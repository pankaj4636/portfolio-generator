'use client';

import { useId, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

const inputClass =
  'w-full rounded-md border border-line bg-white px-3 py-2 text-[0.95rem] text-ink placeholder:text-muted/70 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20';

export function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  rows = 4,
  hint,
  type = 'text'
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  type?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.88rem] font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${inputClass} resize-y leading-relaxed`} />
      ) : (
        <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
      {hint && <p className="mt-1 text-[0.8rem] text-muted">{hint}</p>}
    </div>
  );
}

export function Panel({ title, description, children, action }: { title: string; description?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="border-b border-line px-6 py-7 last:border-b-0">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[1.05rem] font-bold tracking-[-0.01em]">{title}</h2>
          {description && <p className="mt-0.5 text-[0.86rem] text-muted">{description}</p>}
        </div>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/** Editable list of objects with add / remove / reorder. */
export function ListEditor<T>({
  items,
  onChange,
  blank,
  addLabel,
  itemTitle,
  render
}: {
  items: T[];
  onChange: (items: T[]) => void;
  blank: T;
  addLabel: string;
  itemTitle: (item: T, index: number) => string;
  render: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <details key={i} className="group rounded-md border border-line bg-white open:shadow-[0_1px_0_#dadde4]">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-[0.95rem] font-medium">
            <span className="flex-1 truncate">{itemTitle(item, i) || 'Untitled'}</span>
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={(e) => { e.preventDefault(); move(i, i - 1); }} className="rounded p-1 text-muted hover:bg-mist hover:text-ink disabled:opacity-30">
              <ArrowUp size={16} />
            </button>
            <button type="button" aria-label="Move down" disabled={i === items.length - 1} onClick={(e) => { e.preventDefault(); move(i, i + 1); }} className="rounded p-1 text-muted hover:bg-mist hover:text-ink disabled:opacity-30">
              <ArrowDown size={16} />
            </button>
            <button type="button" aria-label="Remove" onClick={(e) => { e.preventDefault(); onChange(items.filter((_, j) => j !== i)); }} className="rounded p-1 text-muted hover:bg-red-50 hover:text-red-700">
              <Trash2 size={16} />
            </button>
          </summary>
          <div className="space-y-3 border-t border-line px-4 py-4">
            {render(item, (patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it))))}
          </div>
        </details>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, { ...blank }])}
        className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-line py-2.5 text-[0.9rem] font-medium text-muted hover:border-cobalt hover:text-cobalt"
      >
        <Plus size={16} /> {addLabel}
      </button>
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }) {
  const styles = {
    primary: 'bg-cobalt text-white hover:bg-cobalt-dark disabled:bg-cobalt/50',
    secondary: 'border border-line bg-white text-ink hover:border-ink disabled:opacity-50',
    danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:opacity-50'
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-[0.92rem] font-medium transition-colors disabled:cursor-not-allowed ${styles} ${className}`}
    >
      {children}
    </button>
  );
}
