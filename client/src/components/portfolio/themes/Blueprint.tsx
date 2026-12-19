import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import type { ReactNode } from 'react';
import type { ResumeData } from '@/lib/types';
import { bullets, dateRange, hostOf, initials, labelledLinks, fitName } from '@/lib/resume';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const AMBER = '#ffc857';

/** Section heading drawn like a callout: label, then a leader line to the edge. */
const Callout = ({ children }: { children: ReactNode }) => (
  <h2 className="mb-8 flex items-center gap-4 font-plexmono text-[0.95rem] text-white">
    <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2" style={{ borderColor: AMBER }} />
    <span className="shrink-0">{children}</span>
    <span className="h-px flex-1 bg-white/35" />
  </h2>
);

/** Horizontal dimension line with arrowheads, as on a technical drawing. */
const Dimension = ({ label }: { label: string }) => (
  <div className="flex items-center gap-3 font-plexmono text-[0.8rem] text-white/70" aria-hidden>
    <span className="relative h-px flex-1 bg-white/50 before:absolute before:-left-px before:-top-[4px] before:border-y-[4.5px] before:border-r-[8px] before:border-y-transparent before:border-r-white/60" />
    <span>{label}</span>
    <span className="relative h-px flex-1 bg-white/50 after:absolute after:-right-px after:-top-[4px] after:border-y-[4.5px] after:border-l-[8px] after:border-y-transparent after:border-l-white/60" />
  </div>
);

export default function Blueprint({ data }: { data: ResumeData }) {
  const links = labelledLinks(data.links);
  const extras = [...(data.achievements ?? []), ...(data.certifications ?? [])];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="@container bp-grid min-h-full p-3 font-plex text-white/90 @3xl:p-6">
      {/* Drawing sheet frame */}
      <div className="mx-auto max-w-[1240px] border-2 border-white/80 p-1.5">
        <div className="border border-white/50 px-5 py-8 @3xl:px-12 @3xl:py-12">
          {/* Hero */}
          <header className="grid gap-10 @4xl:grid-cols-12 @4xl:items-end">
            <div className="@4xl:col-span-7">
              <p className="font-plexmono text-[0.9rem]" style={{ color: AMBER }}>
                {data.tagline}
              </p>
              <h1 className="mt-4 font-semibold leading-[0.92] tracking-[-0.035em] text-white"
            style={{ fontSize: fitName(data.name, 'clamp(3rem,8.5cqw,7.5rem)', 0.6, '4.5rem') }}>
                {data.name}
              </h1>
              <div className="mt-8 max-w-[560px]">
                <Dimension label={`${data.skills.length} skills, ${data.projects.length} projects`} />
              </div>
            </div>

            {/* Title block */}
            <table className="w-full table-fixed border-collapse border-2 border-white/80 font-plexmono text-[0.82rem] @4xl:col-span-5">
              <colgroup>
                <col className="w-[38%]" />
                <col />
                <col className="w-20" />
              </colgroup>
              <tbody>
                <tr>
                  <td className="border border-white/50 px-3 py-2 text-white/60" colSpan={2}>
                    DRAWN BY
                    <span className="mt-1 block text-[1.05rem] text-white">{data.name}</span>
                  </td>
                  <td rowSpan={2} className="border border-white/50 text-center align-middle text-[1.7rem] font-medium" style={{ color: AMBER }}>
                    {initials(data.name)}
                  </td>
                </tr>
                <tr>
                  <td className="border border-white/50 px-3 py-2 text-white/60" colSpan={2}>
                    LOCATION
                    <span className="mt-1 block text-white">{data.location || '—'}</span>
                  </td>
                </tr>
                <tr>
                  <td className="border border-white/50 px-3 py-2 text-white/60">
                    REV
                    <span className="mt-1 block text-white">{today}</span>
                  </td>
                  <td className="border border-white/50 px-3 py-2 text-white/60" colSpan={2}>
                    CONTACT
                    {data.email ? (
                      <a href={`mailto:${data.email}`} className="mt-1 block [overflow-wrap:anywhere] hover:underline" style={{ color: AMBER }}>
                        {data.email}
                      </a>
                    ) : (
                      <span className="mt-1 block text-white">—</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </header>

          {links.length > 0 && (
            <nav className="mt-8 flex flex-wrap gap-3 font-plexmono text-[0.9rem]">
              {links.map((link) => (
                <a key={link.url} href={link.url} {...ext} className="border border-white/60 px-3 py-1.5 hover:border-[#ffc857] hover:text-[#ffc857]">
                  {link.label}
                </a>
              ))}
            </nav>
          )}

          {data.bio && (
            <section className="mt-20">
              <Callout>General notes</Callout>
              <p className="max-w-[44ch] text-[clamp(1.2rem,2.2cqw,1.6rem)] leading-[1.45] text-white">{data.bio}</p>
            </section>
          )}

          {data.projects.length > 0 && (
            <section className="mt-20">
              <Callout>Drawings</Callout>
              <div className="grid gap-5 @3xl:grid-cols-2 @6xl:grid-cols-3">
                {data.projects.map((project, i) => (
                  <article key={i} className="flex flex-col border-2 border-white/70 bg-[#0f3a68]/70">
                    <div className="flex items-center justify-between border-b border-white/50 px-4 py-2 font-plexmono text-[0.78rem] text-white/60">
                      <span>DWG-{String(i + 1).padStart(2, '0')}</span>
                      <span>Scale 1:1</span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-[1.45rem] font-semibold leading-tight text-white">{project.name}</h3>
                      <p className="mt-3 flex-1 leading-relaxed text-white/80">{project.description}</p>
                      {project.url && (
                        <a href={project.url} {...ext} className="mt-5 font-plexmono text-[0.85rem] underline underline-offset-4" style={{ color: AMBER }}>
                          {hostOf(project.url)}
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {data.experience.length > 0 && (
            <section className="mt-20">
              <Callout>Revision history</Callout>
              <ol className="relative ml-1.5 border-l border-dashed border-white/50">
                {data.experience.map((job, i) => (
                  <li key={i} className="relative pb-10 pl-8 last:pb-0">
                    <span className="absolute -left-[7px] top-1.5 h-3 w-3 rotate-45 border-2 bg-[#0f3a68]" style={{ borderColor: AMBER }} />
                    <p className="font-plexmono text-[0.85rem] text-white/60">{dateRange(job.startDate, job.endDate)}</p>
                    <h3 className="mt-1 text-[1.35rem] font-semibold text-white">
                      {job.role} <span className="font-normal text-white/70">at {job.company}</span>
                    </h3>
                    <ul className="mt-3 space-y-1.5">
                      {bullets(job.description).map((point, j) => (
                        <li key={j} className="max-w-[64ch] leading-relaxed text-white/85">
                          <span className="mr-2 font-plexmono" style={{ color: AMBER }}>+</span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <div className="mt-20 grid gap-14 @4xl:grid-cols-2">
            {data.skills.length > 0 && (
              <section>
                <Callout>Bill of materials</Callout>
                {/* Parts list: two columns of item/part cells so long skill lists stay compact */}
                <ol className="grid grid-cols-1 border-l border-t border-white/50 font-plexmono text-[0.9rem] @xl:grid-cols-2">
                  {data.skills.map((skill, i) => (
                    <li key={skill} className="flex border-b border-r border-white/50">
                      <span className="w-12 shrink-0 border-r border-white/50 px-3 py-1.5 text-white/60">{i + 1}</span>
                      <span className="px-3 py-1.5 text-white">{skill}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="space-y-14">
              {data.education.length > 0 && (
                <section>
                  <Callout>Education</Callout>
                  <ul className="space-y-4">
                    {data.education.map((edu, i) => (
                      <li key={i}>
                        <p className="text-[1.15rem] font-semibold text-white">{edu.degree}</p>
                        <p className="text-white/70">
                          {edu.institution} <span className="font-plexmono text-white/60">{edu.year}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {extras.length > 0 && (
                <section>
                  <Callout>Approvals</Callout>
                  <ul className="space-y-2.5">
                    {extras.map((item, i) => (
                      <li key={i} className="leading-snug text-white/90">
                        <span className="mr-2" style={{ color: AMBER }}>✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>

          <footer className="mt-20 flex flex-wrap items-end justify-between gap-6 border-t-2 border-white/80 pt-6">
            {data.email && (
              <a href={`mailto:${data.email}`} className="text-[clamp(1.5rem,4cqw,2.8rem)] font-semibold tracking-[-0.02em] text-white hover:text-[#ffc857]">
                Start a project with {data.name.split(' ')[0]}
              </a>
            )}
            <p className="font-plexmono text-[0.8rem] text-white/60">Sheet 1 of 1, © {new Date().getFullYear()}</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
