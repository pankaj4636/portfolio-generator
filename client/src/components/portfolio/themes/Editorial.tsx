import '@fontsource/newsreader/400.css';
import '@fontsource/newsreader/400-italic.css';
import '@fontsource/newsreader/500.css';
import '@fontsource/newsreader/600.css';
import '@fontsource/public-sans/400.css';
import '@fontsource/public-sans/600.css';
import type { ReactNode } from 'react';
import type { ResumeData } from '@/lib/types';
import { bullets, dateRange, firstName, hostOf, labelledLinks, fitName } from '@/lib/resume';

const INK = '#14202b';
const OXBLOOD = '#8e1f2f';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

const SideBlock = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t-2 border-[#14202b] pt-4">
    <h2 className="font-serif text-[1.35rem] italic">{title}</h2>
    <div className="mt-4">{children}</div>
  </section>
);

export default function Editorial({ data }: { data: ResumeData }) {
  const links = labelledLinks(data.links);
  const year = new Date().getFullYear();

  return (
    <div className="@container min-h-full bg-[#edf0f3] font-public text-[#14202b]" style={{ color: INK }}>
      <div className="mx-auto max-w-[1180px] px-6 pb-12 @3xl:px-12">
        {/* Masthead */}
        <header className="pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#14202b] pb-3 text-[0.9rem]">
            <span>{data.tagline}</span>
            <span className="tabular-nums">Portfolio, {year}</span>
          </div>
          <h1 className="py-[clamp(1.25rem,3cqw,2.5rem)] text-center font-serif font-medium leading-[0.9] tracking-[-0.035em]"
            style={{ fontSize: fitName(data.name, 'clamp(3.2rem,10.5cqw,9.5rem)', 0.52, '3rem') }}>
            {data.name}
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-y-[3px] border-double border-[#14202b] py-3 text-[0.92rem]">
            <span>{data.location}</span>
            <nav className="flex flex-wrap gap-x-5 gap-y-1">
              {links.map((link) => (
                <a key={link.url} href={link.url} {...ext} className="hover:text-[#8e1f2f] hover:underline">
                  {link.label}
                </a>
              ))}
              {data.email && (
                <a href={`mailto:${data.email}`} className="font-semibold text-[#8e1f2f] hover:underline">
                  Write to {firstName(data.name)}
                </a>
              )}
            </nav>
          </div>
        </header>

        {/* Lede */}
        {data.bio && (
          <p className="ed-dropcap mx-auto mt-14 max-w-[36em] font-serif text-[clamp(1.3rem,2.3cqw,1.75rem)] leading-[1.5]">
            {data.bio}
          </p>
        )}

        <div className="mt-16 grid gap-14 @4xl:grid-cols-12 @4xl:gap-12">
          {/* Main column: work */}
          <main className="space-y-14 @4xl:col-span-8">
            {data.projects.length > 0 && (
              <section>
                <h2 className="border-b-2 border-[#14202b] pb-2 font-serif text-[2rem] font-medium tracking-[-0.01em]">Selected work</h2>
                <div className="divide-y divide-[#14202b]/25">
                  {data.projects.map((project, i) => (
                    <article key={i} className="grid gap-2 py-7 @2xl:grid-cols-[1fr_auto] @2xl:gap-8">
                      <div>
                        <h3 className="font-serif text-[1.85rem] font-medium leading-tight tracking-[-0.015em]">{project.name}</h3>
                        <p className="mt-2 max-w-[58ch] font-serif text-[1.15rem] leading-relaxed text-[#14202b]/85">
                          {project.description}
                        </p>
                      </div>
                      {project.url && (
                        <a
                          href={project.url}
                          {...ext}
                          className="self-start whitespace-nowrap text-[0.9rem] font-semibold text-[#8e1f2f] underline decoration-1 underline-offset-4"
                        >
                          {hostOf(project.url)}
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {data.experience.length > 0 && (
              <section>
                <h2 className="border-b-2 border-[#14202b] pb-2 font-serif text-[2rem] font-medium tracking-[-0.01em]">Experience</h2>
                <div className="divide-y divide-[#14202b]/25">
                  {data.experience.map((job, i) => (
                    <article key={i} className="py-7">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-[1.5rem] font-medium">
                          {job.role}, <span className="italic">{job.company}</span>
                        </h3>
                        <span className="text-[0.9rem] tabular-nums text-[#14202b]/70">{dateRange(job.startDate, job.endDate)}</span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {bullets(job.description).map((point, j) => (
                          <li key={j} className="relative max-w-[62ch] pl-5 leading-relaxed">
                            <span aria-hidden className="absolute left-0 top-[0.7em] h-px w-2.5" style={{ background: OXBLOOD }} />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </main>

          {/* Sidebar */}
          <aside className="space-y-10 @4xl:col-span-4">
            {data.skills.length > 0 && (
              <SideBlock title="Areas of expertise">
                <p className="leading-[1.8]">{data.skills.join(', ')}</p>
              </SideBlock>
            )}
            {data.education.length > 0 && (
              <SideBlock title="Education">
                <ul className="space-y-4">
                  {data.education.map((edu, i) => (
                    <li key={i}>
                      <p className="font-semibold">{edu.degree}</p>
                      <p className="text-[#14202b]/75">
                        {edu.institution}
                        {edu.year && `, ${edu.year}`}
                      </p>
                    </li>
                  ))}
                </ul>
              </SideBlock>
            )}
            {(data.achievements?.length ?? 0) > 0 && (
              <SideBlock title="Recognition">
                <ul className="space-y-3 font-serif text-[1.1rem] leading-snug">
                  {data.achievements!.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </SideBlock>
            )}
            {(data.certifications?.length ?? 0) > 0 && (
              <SideBlock title="Certifications">
                <ul className="space-y-2">
                  {data.certifications!.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </SideBlock>
            )}
          </aside>
        </div>

        <footer className="mt-20 border-t-[3px] border-double border-[#14202b] pt-10 text-center">
          {data.email && (
            <a
              href={`mailto:${data.email}`}
              className="block font-serif text-[clamp(1.8rem,5cqw,3.6rem)] italic leading-tight [overflow-wrap:anywhere] text-[#8e1f2f] hover:underline"
            >
              {data.email}
            </a>
          )}
          <p className="mt-8 text-[0.85rem] text-[#14202b]/65">
            © {year} {data.name}
          </p>
        </footer>
      </div>
    </div>
  );
}
