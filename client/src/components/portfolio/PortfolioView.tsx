import type { ResumeData } from '@/lib/types';
import { asTheme } from '@/lib/types';
import { normalize } from '@/lib/resume';
import Swiss from './themes/Swiss';
import Editorial from './themes/Editorial';
import Blueprint from './themes/Blueprint';
import Neon from './themes/Neon';

const COMPONENTS = {
  minimalist: Swiss,
  editorial: Editorial,
  blueprint: Blueprint,
  cyberpunk: Neon
} as const;

export default function PortfolioView({ data, theme }: { data: Partial<ResumeData>; theme: string }) {
  const Theme = COMPONENTS[asTheme(theme)];
  return <Theme data={normalize(data)} />;
}
