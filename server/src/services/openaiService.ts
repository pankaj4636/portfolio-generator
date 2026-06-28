export interface ResumeData {
  name: string;
  tagline: string;
  contactInfo: string;
  bio: string;
  skills: string[];
  experience: Array<{
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    year: string;
  }>;
  projects: Array<{
    name: string;
    description: string;
    url: string;
  }>;
}

const resumeSchema = {
  type: 'object',
  properties: {
    name:        { type: 'string' },
    tagline:     { type: 'string' },
    contactInfo: { type: 'string' },
    bio:         { type: 'string' },
    skills: { type: 'array', items: { type: 'string' } },
    experience: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          company:     { type: 'string' },
          role:        { type: 'string' },
          startDate:   { type: 'string' },
          endDate:     { type: 'string' },
          description: { type: 'string' }
        },
        required: ['company', 'role', 'startDate', 'endDate', 'description']
      }
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          institution: { type: 'string' },
          degree:      { type: 'string' },
          year:        { type: 'string' }
        },
        required: ['institution', 'degree', 'year']
      }
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name:        { type: 'string' },
          description: { type: 'string' },
          url:         { type: 'string' }
        },
        required: ['name', 'description', 'url']
      }
    }
  },
  required: ['name', 'tagline', 'contactInfo', 'bio', 'skills', 'experience', 'education', 'projects']
};

export const parsePdfAndExtractData = async (fileBuffer: Buffer): Promise<ResumeData> => {
  // 1. Dynamic imports for ESM-only packages (required in CommonJS context)
  const pdfParseModule = await import('pdf-parse') as any;
  const pdfParse = typeof pdfParseModule === 'function' 
    ? pdfParseModule 
    : (pdfParseModule.default?.PDFParse || pdfParseModule.PDFParse || pdfParseModule.default || pdfParseModule);
  const { GoogleGenAI }       = await import('@google/genai') as any;

  // 2. Parse PDF text
  const parser = new pdfParse(new Uint8Array(fileBuffer));
  const pdfData = await parser.getText();
  const text = (pdfData.text as string).trim();

  if (!text) {
    throw new Error('No readable text was found in the uploaded PDF.');
  }

  // 3. Init Gemini client (lazy, after dotenv is loaded)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set.');
  }
  const genai = new GoogleGenAI({ apiKey });

  try {
    // 4. Call Gemini with structured JSON output
    const completion = await genai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `You are an expert resume parser. Extract the relevant information from the resume text below and return EXACTLY one valid JSON object. Do not include any explanation, annotations, or markdown.\n\nResume text:\n${text}`
            }
          ]
        }
      ],
      config: {
        temperature: 0,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
        responseSchema: resumeSchema
      }
    });

    const rawText: string | undefined = completion?.text?.trim();

    if (!rawText) {
      throw new Error('Gemini returned an empty response. Please try again.');
    }

    // Strip markdown code fences if present
    const jsonText = rawText
      .replace(/^```json\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    try {
      return JSON.parse(jsonText) as ResumeData;
    } catch (error) {
      console.error('Gemini JSON parse failed:', {
        rawText: rawText.substring(0, 500),
        error: error instanceof Error ? error.message : String(error)
      });
      throw new Error('Failed to parse Gemini JSON response.');
    }
  } catch (error: any) {
    console.error('Gemini API call failed.', error);
    
    // Check if it's a 429 quota error
    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
      throw new Error("Gemini API Quota Exceeded (Error 429). Please provide a new, working API Key in the server/.env file. (You can get a free one from Google AI Studio).");
    }

    throw new Error('Failed to parse resume using Gemini AI: ' + (error.message || 'Unknown error'));
  }
};
