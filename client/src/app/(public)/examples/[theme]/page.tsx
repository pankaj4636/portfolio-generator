import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PortfolioView from '@/components/portfolio/PortfolioView';
import { SAMPLE_RESUME } from '@/lib/sample';
import { THEME_INFO, THEMES, type Theme } from '@/lib/types';

type Props = { params: Promise<{ theme: string }> };

export const generateStaticParams = () => THEMES.map((theme) => ({ theme }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme } = await params;
  const info = THEME_INFO[theme as Theme];
  return { title: info ? `${info.name} theme example — Folio` : 'Theme not found' };
}

export default async function ExamplePage({ params }: Props) {
  const { theme } = await params;
  if (!(THEMES as readonly string[]).includes(theme)) notFound();
  return <PortfolioView data={SAMPLE_RESUME} theme={theme} />;
}
