import dotenv from 'dotenv';

// Load .env once, before anything else reads process.env.
// No `override: true`: real environment variables (Render, Railway, CI) must win over a stray .env file.
dotenv.config();

const toInt = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const config = {
  port: toInt(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  databaseUrl: process.env.DATABASE_URL,
  geminiApiKey: process.env.GEMINI_API_KEY,
  // gemini-2.0-flash was shut down on 2026-06-01. Override with GEMINI_MODEL if needed.
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  // Comma-separated list, e.g. "http://localhost:3000,https://yourapp.com". Empty = allow all (dev only).
  corsOrigins: (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  maxUploadMb: toInt(process.env.MAX_UPLOAD_MB, 5),
  maxPortfoliosPerUser: toInt(process.env.MAX_PORTFOLIOS_PER_USER, 10),
  uploadRateLimit: toInt(process.env.UPLOAD_RATE_LIMIT, 5), // uploads per window per user
  uploadRateWindowMin: toInt(process.env.UPLOAD_RATE_WINDOW_MIN, 15)
};

export const THEMES = ['minimalist', 'editorial', 'blueprint', 'cyberpunk'] as const;
export type Theme = (typeof THEMES)[number];

// Slugs that would collide with frontend routes (e.g. /dashboard) and must never be claimed.
export const RESERVED_SLUGS = new Set([
  'api', 'admin', 'dashboard', 'sign-in', 'sign-up', 'signin', 'signup', 'login', 'logout',
  'settings', 'account', 'profile', 'editor', 'edit', 'new', 'portfolio', 'portfolios',
  'pricing', 'about', 'contact', 'help', 'support', 'terms', 'privacy', 'health',
  '_next', 'static', 'public', 'assets', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'www'
]);
