'use client';

import { Check } from 'lucide-react';
import PortfolioView from '@/components/portfolio/PortfolioView';
import ScaledPreview from '@/components/portfolio/ScaledPreview';
import { THEME_INFO, THEMES, type ResumeData, type Theme } from '@/lib/types';
import { Panel } from './fields';

export default function ThemePicker({
  data,
  value,
  onChange,
  saving
}: {
  data: ResumeData;
  value: Theme;
  onChange: (theme: Theme) => void;
  saving: boolean;
}) {
  return (
    <Panel title="Theme" description="Shown with your own content. Changes save straight away.">
      <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-4">
        {THEMES.map((theme) => {
          const selected = theme === value;
          return (
            <button
              key={theme}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={saving}
              onClick={() => onChange(theme)}
              className={`group overflow-hidden rounded-lg border-2 bg-white text-left transition-colors ${
                selected ? 'border-cobalt' : 'border-line hover:border-ink'
              }`}
            >
              <ScaledPreview height={900}>
                <PortfolioView data={data} theme={theme} />
              </ScaledPreview>
              <div className="flex items-start justify-between gap-2 border-t border-line px-3 py-2.5">
                <div>
                  <p className="text-[0.95rem] font-bold">{THEME_INFO[theme].name}</p>
                  <p className="text-[0.8rem] leading-snug text-muted">{THEME_INFO[theme].description}</p>
                </div>
                {selected && (
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cobalt text-white">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}
