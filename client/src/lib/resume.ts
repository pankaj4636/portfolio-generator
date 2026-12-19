import type { ProfileLink, ResumeData } from './types';

/** Fill in defaults so themes never crash on partial data (older portfolios, hand edits). */
export const normalize = (data: Partial<ResumeData> | null | undefined): ResumeData => ({
  name: data?.name?.trim() || 'Your Name',
  tagline: data?.tagline?.trim() ?? '',
  contactInfo: data?.contactInfo ?? '',
  bio: data?.bio?.trim() ?? '',
  email: data?.email || extractEmail(data?.contactInfo) || '',
  phone: data?.phone || extractPhone(data?.contactInfo) || '',
  location: data?.location ?? '',
  links: (data?.links ?? []).filter((link) => link?.url),
  skills: (data?.skills ?? []).filter(Boolean),
  experience: (data?.experience ?? []).filter((e) => e?.company || e?.role),
  education: (data?.education ?? []).filter((e) => e?.institution || e?.degree),
  projects: (data?.projects ?? []).filter((p) => p?.name),
  certifications: (data?.certifications ?? []).filter(Boolean),
  achievements: (data?.achievements ?? []).filter(Boolean)
});

const extractEmail = (text?: string) => text?.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0];
const extractPhone = (text?: string) => text?.match(/\+?\d[\d\s()-]{7,}\d/)?.[0]?.trim();

/** Splits a description into bullet points ("\n", "•", "- " or "; " separated). */
export const bullets = (text: string): string[] =>
  text
    .split(/\n|•|(?:^|\s)[-–]\s(?=[A-Z])/)
    .map((line) => line.replace(/^[\s*•\-–]+/, '').trim())
    .filter(Boolean);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

export const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

export const dateRange = (start: string, end: string) =>
  [start, end].filter(Boolean).join(' – ');

export const hostOf = (url: string) => {
  try {
    const u = new URL(url);
    if (u.protocol === 'mailto:') return u.pathname;
    return (u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/$/, '')).slice(0, 48);
  } catch {
    return url;
  }
};

const KNOWN: Array<[RegExp, string]> = [
  [/github\.com/i, 'GitHub'],
  [/linkedin\.com/i, 'LinkedIn'],
  [/leetcode\.com/i, 'LeetCode'],
  [/codeforces\.com/i, 'Codeforces'],
  [/codechef\.com/i, 'CodeChef'],
  [/(x|twitter)\.com/i, 'X'],
  [/kaggle\.com/i, 'Kaggle'],
  [/medium\.com/i, 'Medium'],
  [/behance\.net/i, 'Behance'],
  [/dribbble\.com/i, 'Dribbble']
];

/** Links with a readable label; the website-style label wins over model output like "Link". */
export const labelledLinks = (links: ProfileLink[] = []) =>
  links.map((link) => {
    const known = KNOWN.find(([re]) => re.test(link.url))?.[1];
    const label = known ?? (link.label && !/^(link|url|website)$/i.test(link.label) ? link.label : hostOf(link.url));
    return { ...link, label };
  });

/**
 * Font size for a display name that never overflows its container: the normal fluid size,
 * capped so the longest word fits on one line. `glyph` is the average character width in em
 * for the typeface (wider for uppercase or wide fonts); `inset` is horizontal padding to leave.
 */
export const fitName = (name: string, fluid: string, glyph: number, inset = '3rem') => {
  const longest = Math.max(4, ...name.split(/\s+/).map((w) => w.length));
  return `min(${fluid}, calc((100cqw - ${inset}) / ${(longest * glyph).toFixed(2)}))`;
};
