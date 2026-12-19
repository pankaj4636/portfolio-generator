'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { appUrl, type Api } from '@/lib/api';
import type { Portfolio } from '@/lib/types';
import { Button, Field, Panel } from './fields';
import { useToast } from './Toast';

export default function PublishSettings({
  api,
  portfolio,
  onUpdate
}: {
  api: Api;
  portfolio: Portfolio;
  onUpdate: (portfolio: Portfolio) => void;
}) {
  const toast = useToast();
  const router = useRouter();
  const url = appUrl(portfolio.slug);
  const [copied, setCopied] = useState(false);
  const [slug, setSlug] = useState(portfolio.slug);
  const [slugStatus, setSlugStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [domain, setDomain] = useState(portfolio.customDomain ?? '');
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState('');

  // Live availability check while typing a new URL.
  useEffect(() => {
    const value = slug.trim().toLowerCase();
    if (!value || value === portfolio.slug) {
      setSlugStatus(null);
      return;
    }
    const timer = setTimeout(() => {
      api
        .checkSlug(value)
        .then((r) => setSlugStatus(r.available ? { ok: true, message: 'Available' } : { ok: false, message: r.reason ?? 'Not available' }))
        .catch(() => setSlugStatus(null));
    }, 350);
    return () => clearTimeout(timer);
  }, [slug, portfolio.slug, api]);

  const run = async (key: string, action: () => Promise<{ portfolio: Portfolio }>, success: string) => {
    setBusy(key);
    try {
      const { portfolio: updated } = await action();
      onUpdate(updated);
      toast(success);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Something went wrong.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <Panel title="Share">
        <div className="flex items-center gap-2 rounded-md border border-line bg-mist px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-[0.92rem]">{url}</span>
          <button type="button" onClick={copy} className="flex items-center gap-1 rounded px-2 py-1 text-[0.85rem] font-medium text-cobalt hover:bg-white">
            {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy'}
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open portfolio" className="rounded p-1 text-muted hover:bg-white hover:text-ink">
            <ExternalLink size={16} />
          </a>
        </div>
        <p className="text-[0.88rem] text-muted">
          {portfolio.viewCount} {portfolio.viewCount === 1 ? 'view' : 'views'} so far.
        </p>
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-md border border-line bg-white px-4 py-3">
          <span>
            <span className="block text-[0.95rem] font-medium">{portfolio.isPublished ? 'Published' : 'Unpublished'}</span>
            <span className="block text-[0.84rem] text-muted">
              {portfolio.isPublished ? 'Anyone with the link can see it.' : 'Only you can see it, here in the editor.'}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={portfolio.isPublished}
            disabled={busy === 'publish'}
            onChange={(e) =>
              run('publish', () => api.setPublished(portfolio.id, e.target.checked), e.target.checked ? 'Published' : 'Unpublished')
            }
            className="peer sr-only"
          />
          <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-line transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-cobalt peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cobalt" />
        </label>
      </Panel>

      <Panel title="Page address">
        <div>
          <Field label="Your link" value={slug} onChange={(v) => setSlug(v.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} hint={`${appUrl('')}${slug || '…'}`} />
          {slugStatus && (
            <p className={`mt-1 text-[0.84rem] font-medium ${slugStatus.ok ? 'text-emerald-700' : 'text-red-700'}`}>{slugStatus.message}</p>
          )}
        </div>
        <Button
          variant="secondary"
          disabled={busy === 'slug' || slug === portfolio.slug || slugStatus?.ok === false}
          onClick={() => run('slug', () => api.setSlug(portfolio.id, slug), 'Link changed. Old links will stop working.')}
        >
          Change link
        </Button>
      </Panel>

      <Panel title="Custom domain" description="Show this portfolio at your own domain, like yourname.dev.">
        <Field label="Domain" value={domain} onChange={setDomain} placeholder="yourname.dev" />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={busy === 'domain' || !domain.trim() || domain.trim() === portfolio.customDomain}
            onClick={() => run('domain', () => api.setDomain(portfolio.id, domain.trim()), 'Domain connected')}
          >
            Connect domain
          </Button>
          {portfolio.customDomain && (
            <Button
              variant="secondary"
              disabled={busy === 'domain'}
              onClick={() => run('domain', async () => { const r = await api.setDomain(portfolio.id, null); setDomain(''); return r; }, 'Domain removed')}
            >
              Remove
            </Button>
          )}
        </div>
        {portfolio.customDomain && (
          <div className="rounded-md bg-mist px-4 py-3 text-[0.86rem] leading-relaxed">
            At your domain provider, add a <strong>CNAME</strong> record for <strong>{portfolio.customDomain}</strong> pointing to{' '}
            <strong>{process.env.NEXT_PUBLIC_APP_DOMAIN || 'your app domain'}</strong>. DNS changes can take up to a day.
          </div>
        )}
      </Panel>

      <Panel title="Delete portfolio">
        <p className="text-[0.9rem] text-muted">
          This removes the page and its link for good. Type <strong className="text-ink">{portfolio.slug}</strong> to confirm.
        </p>
        <Field label="Confirm link" value={confirmDelete} onChange={setConfirmDelete} />
        <Button
          variant="danger"
          disabled={confirmDelete !== portfolio.slug || busy === 'delete'}
          onClick={async () => {
            setBusy('delete');
            try {
              await api.remove(portfolio.id);
              toast('Portfolio deleted');
              router.push('/dashboard');
            } catch (e) {
              toast(e instanceof Error ? e.message : 'Could not delete.', 'error');
              setBusy(null);
            }
          }}
        >
          Delete portfolio
        </Button>
      </Panel>
    </>
  );
}
