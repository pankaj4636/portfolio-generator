import { ClerkProvider } from '@clerk/nextjs';

/** Clerk is only loaded for the app itself, never on public portfolio pages (which may run on custom domains). */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
