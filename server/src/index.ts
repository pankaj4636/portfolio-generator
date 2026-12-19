import { config } from './config';
import { createApp } from './app';
import { pool, prisma } from './lib/prisma';

const missing = ['DATABASE_URL', 'CLERK_SECRET_KEY', 'CLERK_PUBLISHABLE_KEY'].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}
if (!config.geminiApiKey) {
  console.warn('GEMINI_API_KEY is not set: resume uploads will fail until it is configured.');
}

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port} (Gemini model: ${config.geminiModel})`);
});

const shutdown = (signal: string) => {
  console.log(`${signal} received, shutting down…`);
  server.close(async () => {
    await prisma.$disconnect().catch(() => undefined);
    await pool.end().catch(() => undefined);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
