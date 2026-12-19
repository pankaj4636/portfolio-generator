import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/600.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import type { ReactNode } from 'react';
import type { ResumeData } from '@/lib/types';
import { bullets, dateRange, hostOf, labelledLinks, fitName } from '@/lib/resume';

const MAGENTA = '#ff2e88';
const CYAN = '#22e4ff';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

const Heading = ({ children, color = CYAN }: { children: ReactNode; color?: string }) => (
  <h2 className="mb-8 font-chakra text-[clamp(1.6rem,3.4cqw,2.4rem)] font-bold uppercase tracking-[0.04em]" style={{ color }}>
    {children}
  </h2>
);

export default function Neon({ data }: { data: ResumeData }) {
  const links = labelledLinks(data.links);
  const extras = [...(data.achievements ?? []), ...(data.certifications ?? [])];

  return (
    <div className="@container relative min-h-full overflow-hidden bg-[#140b26] font-jbmono text-[#e9e4f5]">
      <div aria-hidden className="neon-scan pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full opacity-30 blur-[120px]"
        style={{ background: MAGENTA }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-[700px] h-[420px] w-[420px] rounded-full opacity-20 blur-[120px]"
        style={{ background: CYAN }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 @3xl:px-12">
        <header className="flex flex-wrap items-center justify-between gap-4 pt-8 text-[0.85rem]">
          <span style={{ color: CYAN }}>~/{data.name.toLowerCase().replace(/\s+/g, '-')}</span>
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            {links.map((link) => (
              <a key={link.url} href={link.url} {...ext} className="text-[#e9e4f5]/80 hover:text-[#22e4ff]">
                [{link.label.toLowerCase()}]
              </a>
            ))}
          </nav>
        </header>

        <section className="pb-20 pt-[clamp(4rem,11cqw,9rem)]">
          <p className="neon-caret text-[clamp(1rem,1.8cqw,1.25rem)]" style={{ color: CYAN }}>
            &gt; {data.tagline || 'hello, world'}
          </p>
          <h1
            tabIndex={0}
            className="neon-glitch mt-6 font-chakra font-bold uppercase leading-[0.88] tracking-[-0.01em] text-white outline-none"
            style={{ fontSize: fitName(data.name, 'clamp(3.2rem,10cqw,9rem)', 0.74, '3rem'),  textShadow: `0 0 28px ${MAGENTA}55` }}
          >
            {data.name}
          </h1>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            {data.email && (
              <a
                href={`mailto:${data.email}`}
                className="neon-cut px-6 py-3 font-chakra text-[1.05rem] font-semibold uppercase tracking-[0.06em] text-[#140b26] transition-colors hover:bg-white"
                style={{ background: MAGENTA }}
              >
                Contact me
              </a>
            )}
            {data.location && <span className="text-[0.95rem] text-[#e9e4f5]/70">// {data.location}</span>}
          </div>
        </section>

        {data.bio && (
          <section className="neon-cut mb-24 border-l-4 bg-white/[0.04] p-7 @3xl:p-10" style={{ borderColor: CYAN }}>
            <p className="max-w-[60ch] text-[clamp(1.05rem,1.9cqw,1.3rem)] leading-[1.7]">{data.bio}</p>
          </section>
        )}

        {data.projects.length > 0 && (
          <section className="mb-24">
            <Heading>Projects</Heading>
            <div className="grid gap-5 @3xl:grid-cols-2">
              {data.projects.map((project, i) => (
                <article
                  key={i}
                  className="neon-cut group relative bg-gradient-to-br from-[#22e4ff]/60 to-[#ff2e88]/60 p-px transition-colors hover:from-[#22e4ff] hover:to-[#ff2e88]"
                >
                  <div className="neon-cut flex h-full flex-col bg-[#1a1030] p-6">
                    <h3 className="font-chakra text-[1.5rem] font-semibold text-white">{project.name}</h3>
                    <p className="mt-3 flex-1 text-[0.95rem] leading-[1.7] text-[#e9e4f5]/80">{project.description}</p>
                    {project.url && (
                      <a href={project.url} {...ext} className="mt-5 text-[0.85rem] hover:underline" style={{ color: CYAN }}>
                        $ open {hostOf(project.url)}
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {data.experience.length > 0 && (
          <section className="mb-24">
            <Heading color={MAGENTA}>Experience log</Heading>
            <ol className="space-y-10">
              {data.experience.map((job, i) => (
                <li key={i} className="grid gap-3 @3xl:grid-cols-[220px_1fr] @3xl:gap-10">
                  <p className="text-[0.85rem]" style={{ color: CYAN }}>
                    [{dateRange(job.startDate, job.endDate)}]
                  </p>
                  <div>
                    <h3 className="font-chakra text-[1.4rem] font-semibold text-white">
                      {job.role} <span style={{ color: MAGENTA }}>@</span> {job.company}
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {bullets(job.description).map((point, j) => (
                        <li key={j} className="max-w-[66ch] text-[0.95rem] leading-[1.7] text-[#e9e4f5]/85">
                          <span className="mr-2" style={{ color: MAGENTA }}>›</span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {data.skills.length > 0 && (
          <section className="mb-24">
            <Heading>Stack</Heading>
            <ul className="flex flex-wrap gap-2.5">
              {data.skills.map((skill) => (
                <li key={skill} className="border px-3 py-1.5 text-[0.9rem]" style={{ borderColor: `${MAGENTA}99` }}>
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {(data.education.length > 0 || extras.length > 0) && (
          <section className="mb-24 grid gap-14 @3xl:grid-cols-2">
            {data.education.length > 0 && (
              <div>
                <Heading color={MAGENTA}>Education</Heading>
                <ul className="space-y-5">
                  {data.education.map((edu, i) => (
                    <li key={i}>
                      <p className="font-chakra text-[1.25rem] font-semibold text-white">{edu.degree}</p>
                      <p className="text-[0.92rem] text-[#e9e4f5]/70">
                        {edu.institution} {edu.year && <span style={{ color: CYAN }}>/ {edu.year}</span>}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {extras.length > 0 && (
              <div>
                <Heading>Unlocked</Heading>
                <ul className="space-y-3">
                  {extras.map((item, i) => (
                    <li key={i} className="text-[0.95rem] leading-snug">
                      <span className="mr-2" style={{ color: CYAN }}>★</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <footer className="border-t pb-12 pt-14" style={{ borderColor: `${CYAN}40` }}>
          {data.email && (
            <a
              href={`mailto:${data.email}`}
              className="block [overflow-wrap:anywhere] font-chakra text-[clamp(1.8rem,5.5cqw,4.2rem)] font-bold leading-none text-white hover:text-[#22e4ff]"
            >
              {data.email}
            </a>
          )}
          <p className="mt-10 text-[0.8rem] text-[#e9e4f5]/50">
            © {new Date().getFullYear()} {data.name} // end of transmission
          </p>
        </footer>
      </div>
    </div>
  );
}
