import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { UserButton } from '@clerk/nextjs';
import Logo from '@/components/Logo';
import { ToastProvider } from '@/components/dashboard/Toast';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Auth check lives here (Clerk's recommended resource-based check), not in path-matching middleware.
  await auth.protect();

  return (
    <ToastProvider>
      <div className="min-h-screen bg-mist">
        <header className="sticky top-0 z-30 border-b border-line bg-white">
          <div className="flex h-14 items-center justify-between px-5">
            <Link href="/dashboard" aria-label="Your portfolios">
              <Logo />
            </Link>
            <UserButton />
          </div>
        </header>
        {children}
      </div>
    </ToastProvider>
  );
}
