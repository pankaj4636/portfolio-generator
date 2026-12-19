'use client';

import Link from 'next/link';
import { Show, UserButton } from '@clerk/nextjs';

export default function NavActions() {
  return (
    <div className="flex items-center gap-3">
      <Show when="signed-out">
        <Link href="/sign-in" className="px-2 py-1.5 text-[0.92rem] font-medium hover:text-cobalt">
          Sign in
        </Link>
      </Show>
      <Show when="signed-in">
        <Link href="/dashboard" className="px-2 py-1.5 text-[0.92rem] font-medium hover:text-cobalt">
          Your portfolios
        </Link>
        <UserButton />
      </Show>
    </div>
  );
}
