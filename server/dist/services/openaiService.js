"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsePdfAndExtractData = void 0;
const pdf_parse_1 = require("pdf-parse");
// Lazy-initialize so dotenv has time to load before the client is created
let _client = null;
async function getClient() {
    if (!_client) {
        const { GoogleGenAI } = await import('@google/genai');
        _client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return _client;
}
const parsePdfAndExtractData = async (fileBuffer) => {
    // 1. Extract text from PDF buffer
    const parser = new pdf_parse_1.PDFParse({ data: fileBuffer });
    const pdfData = await parser.getText();
    const text = pdfData.text.trim();
    if (!text) {
        throw new Error('No readable text was found in the uploaded PDF.');
    }
    // 2. Define the strict JSON schema for Gemini structured output
    const resumeSchema = {
        type: 'object',
        properties: {
            name: { type: 'string' },
            tagline: { type: 'string' },
            contactInfo: { type: 'string' },
            bio: { type: 'string' },
            skills: {
                type: 'array',
                items: { type: 'string' }
            },
            experience: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        company: { type: 'string' },
                        role: { type: 'string' },
                        startDate: { type: 'string' },
                        endDate: { type: 'string' },
                        description: { type: 'string' }
                    },
                    required: ['company', 'role', 'startDate', 'endDate', 'description'],
                    additionalProperties: false
                }
            },
            education: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        institution: { type: 'string' },
                        degree: { type: 'string' },
                        year: { type: 'string' }
                    },
                    required: ['institution', 'degree', 'year'],
                    additionalProperties: false
                }
            },
            projects: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        name: { type: 'string' },
                        description: { type: 'string' },
                        url: { type: 'string' }
                    },
                    required: ['name', 'description', 'url'],
                    additionalProperties: false
                }
            }
        },
        required: ['name', 'tagline', 'contactInfo', 'bio', 'skills', 'experience', 'education', 'projects'],
        additionalProperties: false
    };
    // 3. Call Gemini using structured JSON output.
    const completion = await (await getClient()).models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an expert resume parser. Extract the relevant information from the resume text below and return EXACTLY one valid JSON object matching the provided schema. Do not include any explanation, annotations, or markdown.

Resume text:
${text}`,
        config: {
            temperature: 0,
            maxOutputTokens: 1200,
            responseMimeType: 'application/json',
            responseJsonSchema: resumeSchema
        }
    });
    const getGeminiRawText = (response) => {
        const text = response?.text?.trim();
        if (text)
            return text;
        const candidateText = response?.candidates?.[0]?.content?.parts
            ?.map((part) => part?.text?.trim() ?? '')
            .filter(Boolean)
            .join('')
            .trim();
        if (candidateText)
            return candidateText;
        return response?.data?.trim();
    };
    const rawText = getGeminiRawText(completion);
    if (!rawText) {
        throw new Error('Gemini returned an empty response. Please try again.');
    }
    const jsonTextMatch = rawText.match(/(\{[\s\S]*\})|(\[[\s\S]*\])/);
    const jsonText = jsonTextMatch ? jsonTextMatch[0] : rawText;
    try {
        return JSON.parse(jsonText);
    }
    catch (error) {
        console.error('Gemini JSON parse failed', {
            rawText,
            jsonText,
            response: {
                text: completion.text,
                data: completion.data,
                candidates: completion.candidates?.map((candidate) => ({
                    parts: candidate.content?.parts?.map((part) => ({
                        text: part?.text,
                        thought: part?.thought
                    }))
                }))
            }
        });
        throw new Error('Failed to parse Gemini JSON response.');
    }
};
exports.parsePdfAndExtractData = parsePdfAndExtractData;
