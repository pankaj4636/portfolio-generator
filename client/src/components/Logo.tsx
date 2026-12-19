/** Wordmark: a folded-page mark next to the name. */
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[1.2rem] font-extrabold tracking-[-0.04em] text-ink ${className}`}>
      <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden>
        <path d="M1 1h13l7 7v17H1z" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M14 1v7h7" fill="#2340f0" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M5 14h12M5 19h8" stroke="#2340f0" strokeWidth="2" />
      </svg>
      Folio
    </span>
  );
}
