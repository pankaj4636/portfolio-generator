import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <p className="text-[5rem] font-extrabold leading-none tracking-[-0.05em]">404</p>
      <h1 className="mt-4 text-2xl font-bold">This page doesn’t exist</h1>
      <p className="mt-2 text-muted">
        The portfolio may have been unpublished, renamed or deleted. Check the link with the person who shared it.
      </p>
      <Link href="/" className="mt-8 self-start rounded-md bg-ink px-5 py-3 font-medium text-white hover:bg-cobalt">
        Make your own portfolio
      </Link>
    </main>
  );
}
