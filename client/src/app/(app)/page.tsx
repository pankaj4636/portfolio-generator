import Link from 'next/link';
import Logo from '@/components/Logo';
import NavActions from '@/components/landing/NavActions';
import ThemeShowcase from '@/components/landing/ThemeShowcase';

const STEPS = [
  {
    title: 'Upload your resume',
    body: 'Drop in the PDF you already have. We pull out your experience, projects, skills and links.'
  },
  {
    title: 'Check it and pick a look',
    body: 'Fix anything we got wrong, reorder your projects, and choose one of four designed themes.'
  },
  {
    title: 'Share one link',
    body: 'Put it on LinkedIn, in your email signature and on job applications. Connect your own domain if you have one.'
  }
];

const FEATURES = [
  ['Edit everything', 'Every line on the page is editable, with a live preview beside the form.'],
  ['Your own domain', 'Point yourname.dev at your portfolio and it shows there, no hosting to manage.'],
  ['See who’s looking', 'A view count on each portfolio shows when your link is being opened.'],
  ['Found by search', 'Each page ships with proper titles, descriptions and structured data for Google.'],
  ['Publish when ready', 'Keep a portfolio private while you work on it, then publish with one switch.'],
  ['Several versions', 'Make a separate portfolio for each kind of role you apply to.']
];

export default function HomePage() {
  return (
    <div className="bg-white">
      <header className="mx-auto flex max-w-[1240px] items-center justify-between px-6 py-5">
        <Logo />
        <NavActions />
      </header>

      <main>
        <section className="mx-auto grid max-w-[1240px] items-center gap-12 px-6 pb-24 pt-10 lg:grid-cols-[0.9fr_1.1fr] lg:pt-16">
          <div>
            <h1 className="text-[clamp(2.8rem,6vw,4.9rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
              Turn your resume into a portfolio site.
            </h1>
            <p className="mt-6 max-w-[34ch] text-[1.2rem] leading-relaxed text-muted">
              Upload a PDF and get a designed, editable website with its own link in under a minute.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/dashboard" className="rounded-md bg-cobalt px-6 py-3.5 text-[1.02rem] font-bold text-white hover:bg-cobalt-dark">
                Upload your resume
              </Link>
              <Link href="/examples/minimalist" className="px-2 py-3 text-[1.02rem] font-medium underline-offset-4 hover:underline">
                See an example
              </Link>
            </div>
            <p className="mt-5 text-[0.9rem] text-muted">Free to use. Sign in with Google or email.</p>
          </div>
          <ThemeShowcase />
        </section>

        <section className="border-t border-line bg-mist">
          <div className="mx-auto max-w-[1240px] px-6 py-20">
            <h2 className="text-[2.2rem] font-extrabold tracking-[-0.04em]">How it works</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[0.95rem] font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-[1.25rem] font-bold tracking-[-0.02em]">{step.title}</h3>
                  <p className="mt-2 max-w-[38ch] leading-relaxed text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-6 py-20">
          <h2 className="max-w-[18ch] text-[2.2rem] font-extrabold leading-tight tracking-[-0.04em]">
            Everything you need to be taken seriously online
          </h2>
          <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([title, body]) => (
              <div key={title} className="border-t-2 border-ink pt-4">
                <dt className="text-[1.1rem] font-bold">{title}</dt>
                <dd className="mt-1.5 leading-relaxed text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="bg-cobalt">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-8 px-6 py-16">
            <h2 className="max-w-[20ch] text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-white">
              Your next recruiter is going to search your name.
            </h2>
            <Link href="/dashboard" className="rounded-md bg-white px-6 py-3.5 text-[1.02rem] font-bold text-cobalt hover:bg-mist">
              Make your portfolio
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-[0.88rem] text-muted">
        <Logo className="!text-[1rem]" />
        <p>© {new Date().getFullYear()} Folio</p>
      </footer>
    </div>
  );
}
