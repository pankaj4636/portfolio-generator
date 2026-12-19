export const THEMES = ['minimalist', 'editorial', 'blueprint', 'cyberpunk'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_INFO: Record<Theme, { name: string; description: string }> = {
  minimalist: { name: 'Swiss', description: 'White page, strict grid, your name set large.' },
  editorial: { name: 'Editorial', description: 'Magazine layout with a serif masthead.' },
  blueprint: { name: 'Blueprint', description: 'Engineering-drawing blue with a title block.' },
  cyberpunk: { name: 'Neon', description: 'Dark, magenta and cyan, with a glitch on hover.' }
};

export interface Experience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
}
export interface Education {
  institution: string;
  degree: string;
  year: string;
}
export interface Project {
  name: string;
  description: string;
  url: string;
}
export interface ProfileLink {
  label: string;
  url: string;
}

export interface ResumeData {
  name: string;
  tagline: string;
  contactInfo: string;
  bio: string;
  email?: string;
  phone?: string;
  location?: string;
  links?: ProfileLink[];
  skills: string[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certifications?: string[];
  achievements?: string[];
}

export interface Portfolio {
  id: string;
  slug: string;
  theme: string;
  customDomain: string | null;
  data: ResumeData;
  isPublished: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export type PortfolioSummary = Omit<Portfolio, 'data'> & { name: string; tagline: string };

export const asTheme = (value: string | undefined): Theme =>
  (THEMES as readonly string[]).includes(value ?? '') ? (value as Theme) : 'minimalist';
