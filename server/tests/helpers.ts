/**
 * Test harness: starts a throwaway embedded PostgreSQL, creates the schema, and builds the app
 * with a fake auth provider (header `x-test-user`) and a fake resume parser — no Clerk or Gemini needed.
 */
import { chmodSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';
import type { Express } from 'express';

const PORT = 54329;
let pg: EmbeddedPostgres | null = null;
let dataDir = '';

// Mirrors prisma/schema.prisma (what `prisma db push` creates).
const DDL = `
CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY, "clerkId" TEXT UNIQUE, "email" TEXT NOT NULL UNIQUE, "name" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE TABLE "Template" (
  "id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "description" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Portfolio" (
  "id" TEXT PRIMARY KEY, "slug" TEXT NOT NULL UNIQUE, "theme" TEXT NOT NULL DEFAULT 'minimalist',
  "customDomain" TEXT UNIQUE, "data" JSONB NOT NULL, "isPublished" BOOLEAN NOT NULL DEFAULT true,
  "viewCount" INTEGER NOT NULL DEFAULT 0, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "templateId" TEXT REFERENCES "Template"("id") ON DELETE SET NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "Portfolio_userId_idx" ON "Portfolio"("userId");
`;

export const startDatabase = async () => {
  dataDir = mkdtempSync(path.join(tmpdir(), 'pg-test-'));
  chmodSync(dataDir, 0o777); // when running as root, embedded-postgres runs initdb as an unprivileged user
  pg = new EmbeddedPostgres({ databaseDir: path.join(dataDir, 'data'), user: 'postgres', password: 'test', port: PORT, persistent: false, onLog: () => {} });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase('portfolio_test');
  const client = pg.getPgClient('portfolio_test');
  await client.connect();
  await client.query(DDL);
  await client.end();
  process.env.DATABASE_URL = `postgresql://postgres:test@localhost:${PORT}/portfolio_test`;
};

export const stopDatabase = async () => {
  const { prisma, pool } = await import('../src/lib/prisma');
  await prisma.$disconnect();
  await pool.end();
  await pg?.stop();
  rmSync(dataDir, { recursive: true, force: true });
};

export const sampleResume = {
  name: 'Krish Test',
  tagline: 'Full-Stack Developer',
  contactInfo: 'krish@example.com',
  bio: 'I build things.',
  skills: ['C++', 'TypeScript', 'C++', ''],
  experience: [{ company: 'Acme', role: 'Intern', startDate: 'Jun 2025', endDate: 'Aug 2025', description: 'Did stuff' }],
  education: [{ institution: 'IIIT', degree: 'B.Tech CSE', year: '2027' }],
  projects: [
    { name: 'Safe', description: 'ok', url: 'github.com/pankaj4636/x' },
    { name: 'Evil', description: 'xss', url: 'javascript:alert(1)' }
  ]
};

export const buildApp = async (): Promise<Express> => {
  const { createApp } = await import('../src/app');
  const { parseResumeData } = await import('../src/lib/validation');
  return createApp({
    auth: {
      middleware: (_req, _res, next) => next(),
      getUserId: (req) => (req.header('x-test-user') as string | undefined) ?? null,
      getProfile: async (id) => ({ email: `${id}@example.com`, name: `User ${id}` })
    },
    parseResume: async () => parseResumeData(structuredClone(sampleResume)),
    uploadRateLimit: { limit: 1000 }
  });
};

export const PDF = Buffer.from('%PDF-1.4\n% fake pdf for tests\n');
