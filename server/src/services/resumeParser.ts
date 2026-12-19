import { PDFParse } from 'pdf-parse';
// @google/genai's typings are ESM-only, so load types with resolution-mode and the runtime via dynamic import.
import type { GenerateContentConfig, GoogleGenAI, ThinkingLevel } from '@google/genai' with { 'resolution-mode': 'import' };
import { config } from '../config';
import { HttpError } from '../lib/errors';
import { parseResumeData, type ResumeData } from '../lib/validation';

export type { ResumeData };
export type ResumeParser = (fileBuffer: Buffer) => Promise<ResumeData>;

const MAX_RESUME_CHARS = 40_000;

// Standard JSON Schema (sent as responseJsonSchema). The old code sent lowercase JSON-Schema types
// through `responseSchema`, which expects the OpenAPI "OBJECT"/"STRING" enum.
const str = { type: 'string' } as const;
const resumeJsonSchema = {
  type: 'object',
  properties: {
    name: { ...str, description: 'Full name of the candidate.' },
    tagline: { ...str, description: 'Short professional headline, e.g. "Full-Stack Developer". Max ~10 words.' },
    contactInfo: { ...str, description: 'Contact details joined into one line (email | phone | location).' },
    bio: { ...str, description: 'A 2-4 sentence first-person professional summary based only on the resume.' },
    email: str,
    phone: str,
    location: str,
    links: {
      type: 'array',
      description: 'Profile links found in the resume (GitHub, LinkedIn, LeetCode, personal site, …).',
      items: {
        type: 'object',
        properties: { label: str, url: str },
        required: ['label', 'url']
      }
    },
    skills: { type: 'array', items: str },
    experience: {
      type: 'array',
      items: {
        type: 'object',
        properties: { company: str, role: str, startDate: str, endDate: str, description: str },
        required: ['company', 'role', 'startDate', 'endDate', 'description']
      }
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: { institution: str, degree: str, year: str },
        required: ['institution', 'degree', 'year']
      }
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: { name: str, description: str, url: str },
        required: ['name', 'description', 'url']
      }
    },
    certifications: { type: 'array', items: str },
    achievements: { type: 'array', items: str }
  },
  required: ['name', 'tagline', 'contactInfo', 'bio', 'skills', 'experience', 'education', 'projects']
};

const PROMPT = `You are an expert resume parser. Extract information from the resume text below.
Rules:
- Use ONLY information present in the resume. Never invent companies, dates, links or skills.
- If a field is missing, use an empty string "" (or an empty array).
- Dates: keep the resume's wording (e.g. "Jun 2024", "Present").
- skills: individual technologies/skills, no duplicates.
- projects[].url / links[].url: only real URLs from the resume, otherwise "".
- experience[].description and projects[].description: concise, may use "\\n" to separate bullet points.

Resume text:
`;

const extractPdfText = async (fileBuffer: Buffer): Promise<string> => {
  if (fileBuffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
    throw new HttpError(400, 'The uploaded file is not a valid PDF.');
  }

  // pdf-parse v2 API: constructor takes LoadParameters ({ data }), and the parser must be destroyed.
  const parser = new PDFParse({ data: new Uint8Array(fileBuffer) });
  try {
    const result = await parser.getText();
    return result.text
      .replace(/^-- \d+ of \d+ --$/gm, '') // page markers added by pdf-parse
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } catch (error) {
    throw new HttpError(400, 'Could not read the PDF. It may be corrupted or password-protected.', String(error));
  } finally {
    await parser.destroy().catch(() => undefined);
  }
};

let client: GoogleGenAI | null = null;
const getClient = async () => {
  if (!config.geminiApiKey) {
    throw new HttpError(503, 'Resume parsing is not configured (GEMINI_API_KEY is missing on the server).');
  }
  if (!client) {
    const { GoogleGenAI: GenAI } = await import('@google/genai');
    client = new GenAI({ apiKey: config.geminiApiKey });
  }
  return client;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const callGemini = async (text: string) => {
  const genConfig: GenerateContentConfig = {
    temperature: 0,
    maxOutputTokens: 16_384,
    responseMimeType: 'application/json',
    responseJsonSchema: resumeJsonSchema
  };
  if (config.geminiModel.startsWith('gemini-3')) {
    genConfig.thinkingConfig = { thinkingLevel: 'LOW' as ThinkingLevel };
  }

  const genai = await getClient(); // outside the retry loop: a missing key is not retryable
  const maxAttempts = 3;
  for (let attempt = 1; ; attempt++) {
    try {
      return await genai.models.generateContent({
        model: config.geminiModel,
        contents: [{ role: 'user', parts: [{ text: PROMPT + text }] }],
        config: genConfig
      });
    } catch (error: any) {
      const status: number | undefined = error?.status ?? error?.code;
      const message = String(error?.message ?? error);

      if (status === 429 || /quota|RESOURCE_EXHAUSTED/i.test(message)) {
        throw new HttpError(429, 'The AI service is busy or out of quota. Please try again in a minute.');
      }
      if (status === 401 || status === 403 || /API key/i.test(message)) {
        throw new HttpError(503, 'The server\'s Gemini API key is invalid or lacks access.');
      }
      if (status === 404 || /not found|is not supported/i.test(message)) {
        throw new HttpError(503, `Gemini model "${config.geminiModel}" is unavailable. Set GEMINI_MODEL to a current model.`);
      }
      const retryable = status === undefined || status >= 500;
      if (!retryable || attempt >= maxAttempts) {
        console.error('Gemini API call failed:', error);
        throw new HttpError(502, 'The AI service failed to parse the resume. Please try again.');
      }
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
};

export const parsePdfAndExtractData: ResumeParser = async (fileBuffer) => {
  const text = await extractPdfText(fileBuffer);

  if (text.length < 30) {
    throw new HttpError(
      422,
      'No readable text was found in the PDF. Scanned/image-only resumes are not supported — export it as a text PDF.'
    );
  }

  const completion = await callGemini(text.slice(0, MAX_RESUME_CHARS));
  const rawText = completion.text?.trim();
  const finishReason = completion.candidates?.[0]?.finishReason;

  if (!rawText) {
    throw new HttpError(502, 'The AI service returned an empty response. Please try again.');
  }

  const jsonText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    console.error('Gemini JSON parse failed', { finishReason, preview: rawText.slice(0, 300) });
    throw new HttpError(
      502,
      finishReason === 'MAX_TOKENS'
        ? 'The resume is too long to process in one go. Try a shorter version.'
        : 'The AI returned malformed data. Please try again.'
    );
  }

  // Normalise/sanitise everything the model returned (drops unsafe URLs, trims, dedupes skills…)
  return parseResumeData(parsed);
};
