import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import multer from 'multer';
import { rateLimit, type Options as RateLimitOptions } from 'express-rate-limit';
import { config } from './config';
import { HttpError } from './lib/errors';
import { prisma } from './lib/prisma';
import { clerkAuthProvider, type AuthProvider } from './middlewares/auth';
import { createResumeRouter } from './routes/resume';
import { parsePdfAndExtractData, type ResumeParser } from './services/resumeParser';

export interface AppOptions {
  auth?: AuthProvider;
  parseResume?: ResumeParser;
  uploadRateLimit?: Partial<RateLimitOptions>;
}

export const createApp = (options: AppOptions = {}) => {
  const auth = options.auth ?? clerkAuthProvider();
  const parseResume = options.parseResume ?? parsePdfAndExtractData;

  const app = express();
  app.set('trust proxy', 1); // Render/Railway/Vercel sit behind one proxy hop; needed for correct client IPs.
  app.disable('x-powered-by');

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: config.corsOrigins.length ? config.corsOrigins : true,
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(auth.middleware);

  // Gemini calls cost money: limit uploads per signed-in user.
  const uploadLimiter = rateLimit({
    windowMs: config.uploadRateWindowMin * 60 * 1000,
    limit: config.uploadRateLimit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => req.clerkUserId ?? 'anonymous',
    handler: (_req, res) => {
      res.status(429).json({ error: 'Too many uploads. Please wait a few minutes and try again.' });
    },
    ...options.uploadRateLimit
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/health/ready', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', database: 'up' });
    } catch {
      res.status(503).json({ status: 'error', database: 'down' });
    }
  });

  app.use('/api/resume', createResumeRouter({ auth, parseResume, uploadLimiter }));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found.' });
  });

  const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
      next(err);
      return;
    }

    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }

    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? `File is too large. Maximum size is ${config.maxUploadMb} MB.` : err.message;
      res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: message });
      return;
    }

    // Malformed JSON body from express.json()
    if ((err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Request body is not valid JSON.' });
      return;
    }
    if ((err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'Request body is too large.' });
      return;
    }

    console.error('Unhandled error:', err);
    res.status(500).json({
      error: 'Something went wrong on our side.',
      // Never leak internals (DB errors, stack traces) in production responses.
      ...(config.nodeEnv !== 'production' && err instanceof Error ? { details: err.message } : {})
    });
  };
  app.use(errorHandler);

  return app;
};
