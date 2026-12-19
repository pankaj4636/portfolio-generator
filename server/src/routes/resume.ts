import { randomBytes } from 'node:crypto';
import { Router, type Request, type RequestHandler } from 'express';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { config, RESERVED_SLUGS, THEMES } from '../config';
import { prisma } from '../lib/prisma';
import { HttpError, isUniqueViolation } from '../lib/errors';
import {
  domainSchema,
  firstIssue,
  parseResumeData,
  slugify,
  slugSchema,
  themeSchema
} from '../lib/validation';
import { requireUser, type AuthProvider } from '../middlewares/auth';
import { upload } from '../middlewares/upload';
import type { ResumeParser } from '../services/resumeParser';

export interface ResumeRouterDeps {
  auth: AuthProvider;
  parseResume: ResumeParser;
  uploadLimiter: RequestHandler;
}

/** Fields that are safe to expose on the public portfolio page (no userId). */
const publicSelect = {
  id: true,
  slug: true,
  theme: true,
  customDomain: true,
  data: true,
  isPublished: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.PortfolioSelect;

const param = (req: Request, key: string) => {
  const value = req.params[key];
  const single = Array.isArray(value) ? value[0] : value;
  if (!single) throw new HttpError(400, `${key} is required.`);
  return single;
};

const parseOrThrow = <T>(schema: z.ZodType<T>, value: unknown): T => {
  const result = schema.safeParse(value);
  if (!result.success) throw new HttpError(400, firstIssue(result.error));
  return result.data;
};

const randomSuffix = () => randomBytes(3).toString('hex'); // 6 hex chars

export const createResumeRouter = ({ auth, parseResume, uploadLimiter }: ResumeRouterDeps) => {
  const router = Router();
  const authed = requireUser(auth);

  // ---------- helpers bound to the auth provider ----------

  const getOrCreateUser = async (req: Request) => {
    const clerkId = req.clerkUserId;
    if (!clerkId) throw new HttpError(401, 'Unauthenticated. Please sign in.');

    const existing = await prisma.user.findUnique({ where: { clerkId } });
    if (existing) return existing;

    // First time we see this user: fetch real email/name from Clerk (session tokens don't carry them by default).
    const profile = await auth.getProfile(clerkId);
    const fallbackEmail = `${clerkId}@users.clerk.local`;
    let email = profile.email?.toLowerCase() || fallbackEmail;

    const emailOwner = await prisma.user.findUnique({ where: { email } });
    if (emailOwner && !emailOwner.clerkId) {
      // Legacy row without a Clerk id (e.g. seeded) -> link it instead of failing on the unique email.
      return prisma.user.update({ where: { id: emailOwner.id }, data: { clerkId, name: emailOwner.name ?? profile.name } });
    }
    if (emailOwner) email = fallbackEmail;

    try {
      return await prisma.user.create({ data: { clerkId, email, name: profile.name } });
    } catch (error) {
      // Two parallel first requests: the other one won the race.
      if (isUniqueViolation(error)) {
        const user = await prisma.user.findUnique({ where: { clerkId } });
        if (user) return user;
      }
      throw error;
    }
  };

  const getOwnedPortfolio = async (req: Request) => {
    const user = await getOrCreateUser(req);
    const portfolio = await prisma.portfolio.findUnique({ where: { id: param(req, 'id') } });
    if (!portfolio) throw new HttpError(404, 'Portfolio not found.');
    if (portfolio.userId !== user.id) throw new HttpError(403, 'You do not have access to this portfolio.');
    return { user, portfolio };
  };

  const createWithUniqueSlug = async (base: string, data: Omit<Prisma.PortfolioUncheckedCreateInput, 'slug'>) => {
    let root = slugify(base) || 'portfolio';
    if (root.length < 3 || RESERVED_SLUGS.has(root)) root = `${root}-portfolio`.replace(/^-/, '');
    root = root.slice(0, 40).replace(/-+$/, '');

    for (let attempt = 0; attempt < 6; attempt++) {
      const slug = attempt === 0 ? root : `${root}-${randomSuffix()}`;
      try {
        return await prisma.portfolio.create({ data: { ...data, slug } });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
      }
    }
    throw new HttpError(500, 'Could not generate a unique portfolio URL. Please try again.');
  };

  // ---------- public routes ----------

  router.get('/themes', (_req, res) => {
    res.json({ themes: THEMES });
  });

  router.get('/portfolio/slug/:slug', async (req, res) => {
    const slug = param(req, 'slug').toLowerCase();
    const portfolio = await prisma.portfolio.findUnique({ where: { slug }, select: publicSelect });

    if (!portfolio || !portfolio.isPublished) throw new HttpError(404, 'Portfolio not found.');

    // Count a view unless the caller opts out (e.g. owner preview, server-side metadata fetches).
    if (req.query.track !== '0') {
      prisma.portfolio
        .update({ where: { id: portfolio.id }, data: { viewCount: { increment: 1 } } })
        .catch((error: unknown) => console.warn('View count update failed:', error));
    }

    res.json({ portfolio });
  });

  router.get('/portfolio/domain/:domain', async (req, res) => {
    const domain = parseOrThrow(domainSchema, param(req, 'domain'));
    const portfolio = await prisma.portfolio.findUnique({
      where: { customDomain: domain },
      select: { slug: true, isPublished: true }
    });

    if (!portfolio || !portfolio.isPublished) throw new HttpError(404, 'Domain mapping not found.');
    res.json({ slug: portfolio.slug });
  });

  // ---------- authenticated routes ----------

  router.post('/upload', authed, uploadLimiter, upload.single('resume'), async (req, res) => {
    if (!req.file) throw new HttpError(400, 'No PDF file uploaded. Send it in the "resume" form field.');

    const user = await getOrCreateUser(req);
    const count = await prisma.portfolio.count({ where: { userId: user.id } });
    if (count >= config.maxPortfoliosPerUser) {
      throw new HttpError(
        409,
        `You already have ${count} portfolios (limit ${config.maxPortfoliosPerUser}). Delete one to create another.`
      );
    }

    const extractedData = await parseResume(req.file.buffer);

    const portfolio = await createWithUniqueSlug(extractedData.name || user.name || 'portfolio', {
      data: extractedData as Prisma.InputJsonValue,
      userId: user.id
    });

    res.status(201).json({ message: 'Resume parsed and portfolio created successfully', portfolio });
  });

  router.get('/portfolios', authed, async (req, res) => {
    const user = await getOrCreateUser(req);
    const rows = await prisma.portfolio.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
      select: publicSelect
    });

    const portfolios = rows.map(({ data, ...rest }) => {
      const resume = (data ?? {}) as { name?: string; tagline?: string };
      return { ...rest, name: resume.name ?? '', tagline: resume.tagline ?? '' };
    });

    res.json({ portfolios, limit: config.maxPortfoliosPerUser });
  });

  router.get('/slug-available/:slug', authed, async (req, res) => {
    const result = slugSchema.safeParse(param(req, 'slug'));
    if (!result.success) {
      res.json({ available: false, reason: firstIssue(result.error) });
      return;
    }
    const taken = await prisma.portfolio.findUnique({ where: { slug: result.data }, select: { id: true } });
    res.json({ available: !taken, slug: result.data, reason: taken ? 'This URL is already taken.' : undefined });
  });

  router.get('/portfolio/:id', authed, async (req, res) => {
    const { portfolio } = await getOwnedPortfolio(req);
    res.json({ portfolio });
  });

  router.put('/portfolio/:id/theme', authed, async (req, res) => {
    const theme = parseOrThrow(themeSchema, req.body?.theme);
    const { portfolio: owned } = await getOwnedPortfolio(req);
    const portfolio = await prisma.portfolio.update({ where: { id: owned.id }, data: { theme } });
    res.json({ message: 'Theme updated successfully', portfolio });
  });

  router.put('/portfolio/:id/data', authed, async (req, res) => {
    if (req.body?.data === undefined) throw new HttpError(400, 'Data payload is required.');

    let data;
    try {
      data = parseResumeData(req.body.data);
    } catch (error) {
      throw new HttpError(
        400,
        error instanceof z.ZodError ? firstIssue(error) : error instanceof Error ? error.message : 'Invalid data.'
      );
    }

    const { portfolio: owned } = await getOwnedPortfolio(req);
    const portfolio = await prisma.portfolio.update({
      where: { id: owned.id },
      data: { data: data as Prisma.InputJsonValue }
    });
    res.json({ message: 'Portfolio data updated successfully', portfolio });
  });

  router.put('/portfolio/:id/slug', authed, async (req, res) => {
    const slug = parseOrThrow(slugSchema, req.body?.slug);
    const { portfolio: owned } = await getOwnedPortfolio(req);
    try {
      const portfolio = await prisma.portfolio.update({ where: { id: owned.id }, data: { slug } });
      res.json({ message: 'Portfolio URL updated successfully', portfolio });
    } catch (error) {
      if (isUniqueViolation(error)) throw new HttpError(409, 'This URL is already taken.');
      throw error;
    }
  });

  router.put('/portfolio/:id/domain', authed, async (req, res) => {
    const raw = req.body?.domain;
    const customDomain =
      raw === null || raw === undefined || raw === '' ? null : parseOrThrow(domainSchema, String(raw));

    const appDomain = process.env.APP_DOMAIN?.toLowerCase();
    if (customDomain && appDomain && (customDomain === appDomain || customDomain.endsWith(`.${appDomain}`))) {
      throw new HttpError(400, 'You cannot use the app\'s own domain as a custom domain.');
    }

    const { portfolio: owned } = await getOwnedPortfolio(req);
    try {
      const portfolio = await prisma.portfolio.update({ where: { id: owned.id }, data: { customDomain } });
      res.json({
        message: customDomain ? 'Custom domain saved. Point your DNS to the app to activate it.' : 'Custom domain removed.',
        portfolio
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new HttpError(409, 'This domain is already connected to another portfolio.');
      throw error;
    }
  });

  router.put('/portfolio/:id/publish', authed, async (req, res) => {
    const isPublished = parseOrThrow(z.boolean({ message: 'isPublished must be true or false.' }), req.body?.isPublished);
    const { portfolio: owned } = await getOwnedPortfolio(req);
    const portfolio = await prisma.portfolio.update({ where: { id: owned.id }, data: { isPublished } });
    res.json({ message: isPublished ? 'Portfolio published.' : 'Portfolio unpublished.', portfolio });
  });

  router.delete('/portfolio/:id', authed, async (req, res) => {
    const { portfolio } = await getOwnedPortfolio(req);
    await prisma.portfolio.delete({ where: { id: portfolio.id } });
    res.json({ message: 'Portfolio deleted.' });
  });

  return router;
};
