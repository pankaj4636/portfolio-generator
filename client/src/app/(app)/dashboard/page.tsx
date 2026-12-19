'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ExternalLink, Eye } from 'lucide-react';
import UploadResume from '@/components/dashboard/UploadResume';
import { useApi } from '@/components/dashboard/useApi';
import { appUrl } from '@/lib/api';
import { THEME_INFO, asTheme, type PortfolioSummary } from '@/lib/types';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function DashboardPage() {
  const api = useApi();
  const [portfolios, setPortfolios] = useState<PortfolioSummary[] | null>(null);
  const [limit, setLimit] = useState(10);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .list()
      .then((res) => { setPortfolios(res.portfolios); setLimit(res.limit); })
      .catch((e: Error) => setError(e.message));
  }, [api]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-[2rem] font-extrabold tracking-[-0.035em]">Your portfolios</h1>

      {error && <p role="alert" className="mt-6 rounded-md bg-red-50 px-4 py-3 text-red-800">{error}</p>}

      {portfolios === null && !error && (
        <div className="mt-8 space-y-3" aria-busy>
          {[0, 1].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-white" />)}
        </div>
      )}

      {portfolios?.length === 0 && (
        <section className="mt-8">
          <p className="mb-5 max-w-xl text-[1.05rem] text-muted">
            Upload your resume and we’ll turn it into a portfolio site you can edit, style and share.
          </p>
          <UploadResume />
        </section>
      )}

      {portfolios && portfolios.length > 0 && (
        <>
          <ul className="mt-8 divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
            {portfolios.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 hover:bg-mist/60">
                <Link href={`/dashboard/${p.id}`} className="min-w-0 flex-1">
                  <p className="truncate text-[1.05rem] font-bold">{p.name || 'Untitled portfolio'}</p>
                  <p className="truncate text-[0.88rem] text-muted">
                    {THEME_INFO[asTheme(p.theme)].name} theme, edited {formatDate(p.updatedAt)}
                  </p>
                </Link>
                <span className={`rounded-full px-2.5 py-0.5 text-[0.8rem] font-medium ${p.isPublished ? 'bg-emerald-50 text-emerald-800' : 'bg-mist text-muted'}`}>
                  {p.isPublished ? 'Published' : 'Unpublished'}
                </span>
                <span className="flex items-center gap-1 text-[0.88rem] tabular-nums text-muted" title="Page views">
                  <Eye size={15} /> {p.viewCount}
                </span>
                <a href={appUrl(p.slug)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[0.9rem] text-cobalt hover:underline">
                  /{p.slug} <ExternalLink size={14} />
                </a>
                <Link href={`/dashboard/${p.id}`} className="rounded-md border border-line px-3 py-1.5 text-[0.9rem] font-medium hover:border-ink">
                  Edit
                </Link>
              </li>
            ))}
          </ul>

          <section className="mt-10">
            <h2 className="mb-1 text-[1.15rem] font-bold">Create another from a resume</h2>
            <p className="mb-4 text-[0.9rem] text-muted">
              {portfolios.length} of {limit} portfolios used.
            </p>
            {portfolios.length < limit ? (
              <UploadResume compact />
            ) : (
              <p className="rounded-md bg-white px-4 py-3 text-[0.92rem] text-muted">Delete a portfolio to make room for a new one.</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
