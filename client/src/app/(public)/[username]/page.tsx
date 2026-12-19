import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PortfolioView from '@/components/portfolio/PortfolioView';
import { fetchPublicPortfolio } from '@/lib/api';
import { normalize } from '@/lib/resume';

type Props = { params: Promise<{ username: string }> };

// One request per page render: metadata and page share it, so a visit counts one view.
const getPortfolio = cache((slug: string) => fetchPublicPortfolio(slug));

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const portfolio = await getPortfolio(username);
  if (!portfolio) return { title: 'Portfolio not found' };

  const data = normalize(portfolio.data);
  const title = data.tagline ? `${data.name} — ${data.tagline}` : data.name;
  const description = (data.bio || `${data.name}'s portfolio`).slice(0, 160);

  return {
    title,
    description,
    alternates: { canonical: portfolio.customDomain ? `https://${portfolio.customDomain}` : `/${portfolio.slug}` },
    openGraph: { title, description, type: 'profile', url: `/${portfolio.slug}` },
    twitter: { card: 'summary', title, description }
  };
}

export default async function PublicPortfolioPage({ params }: Props) {
  const { username } = await params;
  const portfolio = await getPortfolio(username);
  if (!portfolio) notFound();

  const data = normalize(portfolio.data);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: data.name,
    jobTitle: data.tagline || undefined,
    description: data.bio || undefined,
    email: data.email ? `mailto:${data.email}` : undefined,
    address: data.location || undefined,
    sameAs: data.links?.map((link) => link.url),
    knowsAbout: data.skills,
    alumniOf: data.education.map((edu) => ({ '@type': 'EducationalOrganization', name: edu.institution }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output is safe here once "<" is escaped (prevents </script> injection).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <PortfolioView data={portfolio.data} theme={portfolio.theme} />
    </>
  );
}
