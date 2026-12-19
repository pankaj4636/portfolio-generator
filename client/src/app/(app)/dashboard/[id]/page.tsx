'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, ExternalLink, Monitor, Smartphone } from 'lucide-react';
import ContentForm from '@/components/dashboard/ContentForm';
import ThemePicker from '@/components/dashboard/ThemePicker';
import PublishSettings from '@/components/dashboard/PublishSettings';
import { Button } from '@/components/dashboard/fields';
import { useApi } from '@/components/dashboard/useApi';
import { useToast } from '@/components/dashboard/Toast';
import PortfolioView from '@/components/portfolio/PortfolioView';
import ScaledPreview from '@/components/portfolio/ScaledPreview';
import { appUrl } from '@/lib/api';
import { normalize } from '@/lib/resume';
import { asTheme, type Portfolio, type ResumeData, type Theme } from '@/lib/types';

const TABS = ['Content', 'Theme', 'Publish'] as const;
type Tab = (typeof TABS)[number];

export default function EditorPage() {
  return (
    <Suspense>
      <Editor />
    </Suspense>
  );
}

function Editor() {
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().get('new') === '1';
  const api = useApi();
  const toast = useToast();

  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [draft, setDraft] = useState<ResumeData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('Content');
  const [saving, setSaving] = useState(false);
  const [themeSaving, setThemeSaving] = useState(false);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    api
      .get(id)
      .then(({ portfolio }) => {
        setPortfolio(portfolio);
        setDraft(normalize(portfolio.data));
      })
      .catch((e: Error) => setError(e.message));
  }, [api, id]);

  const dirty = useMemo(
    () => !!portfolio && !!draft && JSON.stringify(normalize(portfolio.data)) !== JSON.stringify(draft),
    [portfolio, draft]
  );

  const save = useCallback(async () => {
    if (!draft || !portfolio || saving) return;
    setSaving(true);
    try {
      const { portfolio: updated } = await api.saveData(portfolio.id, draft);
      setPortfolio(updated);
      setDraft(normalize(updated.data));
      toast('Changes saved');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not save.', 'error');
    } finally {
      setSaving(false);
    }
  }, [api, draft, portfolio, saving, toast]);

  // Ctrl/Cmd+S saves; warn before leaving with unsaved changes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onLeave);
    };
  }, [save, dirty]);

  const changeTheme = async (theme: Theme) => {
    if (!portfolio) return;
    setThemeSaving(true);
    try {
      const { portfolio: updated } = await api.setTheme(portfolio.id, theme);
      setPortfolio((p) => (p ? { ...p, theme: updated.theme } : p));
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not change theme.', 'error');
    } finally {
      setThemeSaving(false);
    }
  };

  if (error) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16">
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-red-800">{error}</p>
        <Link href="/dashboard" className="mt-6 inline-block text-cobalt hover:underline">Back to your portfolios</Link>
      </main>
    );
  }

  if (!portfolio || !draft) {
    return <div className="flex h-[60vh] items-center justify-center text-muted" aria-busy>Loading editor…</div>;
  }

  const theme = asTheme(portfolio.theme);

  return (
    <div className="lg:grid lg:h-[calc(100vh-3.5rem)] lg:grid-cols-[minmax(380px,460px)_1fr]">
      {/* Editor column */}
      <div className="flex flex-col border-r border-line bg-white lg:min-h-0">
        <div className="border-b border-line px-6 pb-0 pt-5">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-[0.85rem] text-muted hover:text-ink">
            <ArrowLeft size={14} /> All portfolios
          </Link>
          <h1 className="mt-2 truncate text-[1.4rem] font-extrabold tracking-[-0.03em]">{draft.name}</h1>
          {isNew && (
            <p className="mt-2 rounded-md bg-cobalt/5 px-3 py-2 text-[0.86rem] text-cobalt-dark">
              Your portfolio is ready. Check the details, pick a theme, then share your link.
            </p>
          )}
          <div role="tablist" className="mt-4 flex gap-6">
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`-mb-px border-b-2 pb-2.5 text-[0.95rem] font-medium ${tab === t ? 'border-cobalt text-ink' : 'border-transparent text-muted hover:text-ink'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div role="tabpanel" className="flex-1 overflow-y-auto">
          {tab === 'Content' && <ContentForm data={draft} onChange={setDraft} />}
          {tab === 'Theme' && <ThemePicker data={draft} value={theme} onChange={changeTheme} saving={themeSaving} />}
          {tab === 'Publish' && <PublishSettings api={api} portfolio={portfolio} onUpdate={setPortfolio} />}
        </div>

        {tab === 'Content' && (
          <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-line bg-white px-6 py-3">
            <span className="text-[0.85rem] text-muted">{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
            <div className="flex gap-2">
              {dirty && (
                <Button variant="secondary" onClick={() => setDraft(normalize(portfolio.data))}>
                  Discard
                </Button>
              )}
              <Button onClick={save} disabled={!dirty || saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Live preview column */}
      <div className="hidden min-h-0 flex-col lg:flex">
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-2.5">
          <div className="flex gap-1 rounded-md bg-mist p-0.5" role="group" aria-label="Preview size">
            {(['desktop', 'mobile'] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={device === d}
                onClick={() => setDevice(d)}
                className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-[0.85rem] ${device === d ? 'bg-white font-medium shadow-sm' : 'text-muted'}`}
              >
                {d === 'desktop' ? <Monitor size={14} /> : <Smartphone size={14} />}
                {d === 'desktop' ? 'Desktop' : 'Phone'}
              </button>
            ))}
          </div>
          <a href={appUrl(portfolio.slug)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[0.88rem] text-cobalt hover:underline">
            Open live page <ExternalLink size={14} />
          </a>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className={`mx-auto overflow-hidden rounded-lg border border-line bg-white shadow-sm ${device === 'mobile' ? 'max-w-[390px]' : ''}`}>
            {device === 'desktop' ? (
              <ScaledPreview width={1280}>
                <PortfolioView data={draft} theme={theme} />
              </ScaledPreview>
            ) : (
              <div className="pointer-events-none select-none" inert>
                <PortfolioView data={draft} theme={theme} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
