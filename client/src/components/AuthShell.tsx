import Link from 'next/link';
import type { ReactNode } from 'react';
import Logo from './Logo';

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col bg-mist">
      <header className="px-6 py-5">
        <Link href="/" aria-label="Folio home">
          <Logo />
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 pb-16">{children}</div>
    </main>
  );
}
