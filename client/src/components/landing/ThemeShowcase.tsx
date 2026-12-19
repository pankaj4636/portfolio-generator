'use client';

import Link from 'next/link';
import { useState } from 'react';
import PortfolioView from '@/components/portfolio/PortfolioView';
import ScaledPreview from '@/components/portfolio/ScaledPreview';
import { SAMPLE_RESUME } from '@/lib/sample';
import { THEME_INFO, THEMES, type Theme } from '@/lib/types';

export default function ThemeShowcase() {
  const [theme, setTheme] = useState<Theme>('minimalist');

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-ink/15 bg-white shadow-[0_30px_60px_-30px_rgba(22,24,29,0.35)]">
        <div className="flex items-center gap-1.5 border-b border-line bg-mist px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="ml-3 truncate rounded bg-white px-3 py-0.5 text-[0.78rem] text-muted">folio.app/aarav-mehta</span>
        </div>
        <ScaledPreview height={860}>
          <PortfolioView data={SAMPLE_RESUME} theme={theme} />
        </ScaledPreview>
      </div>

      <div role="radiogroup" aria-label="Preview theme" className="mt-4 flex flex-wrap items-center gap-2">
        {THEMES.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={theme === t}
            onClick={() => setTheme(t)}
            className={`rounded-full border px-3.5 py-1.5 text-[0.88rem] font-medium transition-colors ${
              theme === t ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'
            }`}
          >
            {THEME_INFO[t].name}
          </button>
        ))}
        <Link href={`/examples/${theme}`} target="_blank" className="ml-auto text-[0.88rem] text-cobalt underline-offset-4 hover:underline">
          Open full example
        </Link>
      </div>
    </div>
  );
}
