import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const APP_HOSTS = new Set(
  [process.env.NEXT_PUBLIC_APP_DOMAIN || 'localhost:3000', 'localhost:3000', '127.0.0.1:3000'].map((h) => h.toLowerCase())
);

/** True for hosts that belong to the app itself (main domain, its www, previews, localhost). */
const isAppHost = (host: string) => {
  const bare = host.replace(/^www\./, '');
  return APP_HOSTS.has(host) || APP_HOSTS.has(bare) || host.endsWith('.vercel.app') || host.startsWith('localhost');
};

/** Routes that need Clerk's server-side session (auth checks happen in their layouts). */
const needsClerk = (pathname: string) => /^\/(dashboard|sign-in|sign-up|api|trpc)(\/|$)/.test(pathname);

const clerk = clerkMiddleware();

export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').toLowerCase();
  const { pathname } = req.nextUrl;

  if (host && !isAppHost(host)) {
    // Custom domain: john.com/ renders /<slug> without changing the URL. Nothing else is served there.
    if (pathname !== '/') return NextResponse.next();
    try {
      const domain = host.replace(/:\d+$/, '');
      const res = await fetch(`${API_URL}/api/resume/portfolio/domain/${encodeURIComponent(domain)}`, { cache: 'no-store' });
      if (res.ok) {
        const { slug } = (await res.json()) as { slug?: string };
        if (slug) return NextResponse.rewrite(new URL(`/${slug}`, req.url));
      }
    } catch {
      // API unreachable: fall through
    }
    return new NextResponse('This domain is not connected to a portfolio yet.', { status: 404 });
  }

  // Public portfolio pages skip Clerk entirely: no auth handshake redirects, faster first paint.
  if (needsClerk(pathname)) return clerk(req, event);
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)'
  ]
};
