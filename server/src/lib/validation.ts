import { z } from 'zod';
import { RESERVED_SLUGS, THEMES } from '../config';

// ---------- helpers ----------

const cleanString = (max: number) =>
  z
    .unknown()
    .optional() // zod 4: absent keys must be explicitly optional *before* the transform
    .transform((value) => (value === null || value === undefined ? '' : String(value)))
    .transform((value) => value.replace(/\u0000/g, '').trim().slice(0, max));

/**
 * Only http(s)/mailto links survive. Blocks `javascript:` / `data:` URLs (stored XSS on public portfolios)
 * and turns bare domains like "github.com/me" into "https://github.com/me".
 */
export const normalizeUrl = (raw: unknown): string => {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value || /^(n\/?a|none|null|-)$/i.test(value)) return '';

  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value.replace(/^\/+/, '')}`;
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) return '';
    if (url.protocol !== 'mailto:' && !url.hostname.includes('.')) return '';
    return url.toString().slice(0, 500);
  } catch {
    return '';
  }
};

const urlField = z.unknown().optional().transform(normalizeUrl);
const list = <T extends z.ZodTypeAny>(item: T, max: number) =>
  z
    .unknown()
    .optional()
    .transform((value) => (Array.isArray(value) ? value.slice(0, max) : []))
    .pipe(z.array(item));

// ---------- resume / portfolio data ----------

const experienceSchema = z.looseObject({
  company: cleanString(200),
  role: cleanString(200),
  startDate: cleanString(50),
  endDate: cleanString(50),
  description: cleanString(4000)
});

const educationSchema = z.looseObject({
  institution: cleanString(200),
  degree: cleanString(200),
  year: cleanString(50)
});

const projectSchema = z.looseObject({
  name: cleanString(200),
  description: cleanString(3000),
  url: urlField
});

const linkSchema = z.looseObject({
  label: cleanString(60),
  url: urlField
});

/**
 * Canonical portfolio data. The original fields (name … projects) are unchanged so existing
 * frontend code keeps working; email/phone/location/links/certifications/achievements are new
 * and optional. Unknown keys are kept, so the frontend can store extra fields.
 */
export const resumeDataSchema = z.looseObject({
  name: cleanString(120),
  tagline: cleanString(200),
  contactInfo: cleanString(500),
  bio: cleanString(3000),
  email: cleanString(200).optional(),
  phone: cleanString(50).optional(),
  location: cleanString(120).optional(),
  links: list(linkSchema, 15)
    .transform((links) => links.filter((link) => link.url))
    .optional(),
  skills: list(cleanString(80), 100).transform((skills) => [...new Set(skills.filter(Boolean))]),
  experience: list(experienceSchema, 30),
  education: list(educationSchema, 15),
  projects: list(projectSchema, 40),
  certifications: list(cleanString(200), 30)
    .transform((items) => items.filter(Boolean))
    .optional(),
  achievements: list(cleanString(400), 30)
    .transform((items) => items.filter(Boolean))
    .optional()
});

export type ResumeData = z.infer<typeof resumeDataSchema>;

export const parseResumeData = (input: unknown): ResumeData => {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new Error('Portfolio data must be a JSON object.');
  }
  return resumeDataSchema.parse(input);
};

// ---------- slug / domain / theme ----------

export const slugify = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Slug must be at least 3 characters.')
  .max(48, 'Slug must be at most 48 characters.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens only.')
  .refine((slug) => !RESERVED_SLUGS.has(slug), 'This slug is reserved.');

/** Accepts "https://www.John.com/" → "www.john.com"; null/empty clears the domain. */
export const normalizeDomain = (raw: string) =>
  raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/:\d+$/, '')
    .replace(/\.$/, '');

export const domainSchema = z
  .string()
  .transform(normalizeDomain)
  .pipe(
    z
      .string()
      .max(253)
      .regex(
        /^(?=.{1,253}$)(?!-)(?:[a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/,
        'Enter a valid domain like yourname.com.'
      )
  );

export const themeSchema = z.enum(THEMES, { message: `Theme must be one of: ${THEMES.join(', ')}.` });

export const firstIssue = (error: z.ZodError) => error.issues[0]?.message ?? 'Invalid input.';
