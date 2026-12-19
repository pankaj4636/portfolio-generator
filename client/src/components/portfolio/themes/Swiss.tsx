import '@fontsource/schibsted-grotesk/400.css';
import '@fontsource/schibsted-grotesk/500.css';
import '@fontsource/schibsted-grotesk/700.css';
import '@fontsource/schibsted-grotesk/800.css';
import { Fragment, type ReactNode } from 'react';
import type { ResumeData } from '@/lib/types';
import { bullets, dateRange, firstName, hostOf, labelledLinks, fitName } from '@/lib/resume';

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <section className="grid gap-4 border-t border-[#16181d] py-10 @3xl:grid-cols-12 @3xl:gap-8 @3xl:py-14">
    <h2 className="text-[0.95rem] font-medium text-[#6a6f7a] @3xl:col-span-3">{label}</h2>
    <div className="@3xl:col-span-9">{children}</div>
  </section>
);

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function Swiss({ data }: { data: ResumeData }) {
  const links = labelledLinks(data.links);
  const extras = [...(data.achievements ?? []), ...(data.certifications ?? [])];

  return (
    <div className="@container min-h-full bg-white font-swiss text-[#16181d]">
      <div className="mx-auto max-w-[1240px] px-6 @3xl:px-12">
        <header className="flex flex-wrap items-center justify-between gap-4 pt-8 text-[0.95rem]">
          <span className="font-medium">{data.name}</span>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((link) => (
              <a key={link.url} href={link.url} {...ext} className="underline-offset-4 hover:text-[#2340f0] hover:underline">
                {link.label}
              </a>
            ))}
            {data.email && (
              <a href={`mailto:${data.email}`} className="text-[#2340f0] underline underline-offset-4">
                Email
              </a>
            )}
          </nav>
        </header>

        <div className="pb-16 pt-[clamp(4rem,12cqw,10rem)] @3xl:pb-24">
          <h1 className="max-w-[12ch] font-extrabold leading-[0.86] tracking-[-0.055em]"
            style={{ fontSize: fitName(data.name, 'clamp(3.4rem,11.5cqw,10.5rem)', 0.6, '3rem') }}>
            {data.name}
          </h1>
          <div className="mt-10 grid gap-6 @3xl:grid-cols-12">
            <p className="text-[clamp(1.35rem,2.6cqw,2rem)] font-medium leading-tight tracking-[-0.02em] @3xl:col-span-6">
              {data.tagline}
            </p>
            {data.location && (
              <p className="text-[1.05rem] text-[#6a6f7a] @3xl:col-span-3 @3xl:col-start-10 @3xl:text-right">
                Based in {data.location}
              </p>
            )}
          </div>
        </div>

        {data.bio && (
          <Row label="About">
            <p className="max-w-[34ch] text-[clamp(1.3rem,2.4cqw,1.9rem)] leading-[1.32] tracking-[-0.015em]">{data.bio}</p>
          </Row>
        )}

        {data.experience.length > 0 && (
          <Row label="Experience">
            <ol className="divide-y divide-[#dadde4]">
              {data.experience.map((job, i) => (
                <li key={i} className="grid gap-3 py-6 first:pt-0 last:pb-0 @2xl:grid-cols-9 @2xl:gap-8">
                  <div className="@2xl:col-span-6">
                    <h3 className="text-[1.3rem] font-bold tracking-[-0.015em]">{job.role}</h3>
                    <p className="text-[1.05rem] text-[#6a6f7a]">{job.company}</p>
                    <ul className="mt-4 space-y-2 text-[1.02rem] leading-relaxed">
                      {bullets(job.description).map((point, j) => (
                        <li key={j} className="max-w-[62ch]">{point}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-[0.98rem] tabular-nums text-[#6a6f7a] @2xl:col-span-3 @2xl:text-right">
                    {dateRange(job.startDate, job.endDate)}
                  </p>
                </li>
              ))}
            </ol>
          </Row>
        )}

        {data.projects.length > 0 && (
          <Row label="Selected work">
            <div className="grid gap-x-10 gap-y-12 @2xl:grid-cols-2">
              {data.projects.map((project, i) => {
                const Title = project.url ? 'a' : 'span';
                return (
                  <article key={i} className="border-t-4 border-[#16181d] pt-5">
                    <h3 className="text-[1.6rem] font-bold leading-tight tracking-[-0.025em]">
                      <Title
                        {...(project.url ? { href: project.url, ...ext } : {})}
                        className={project.url ? 'hover:text-[#2340f0]' : undefined}
                      >
                        {project.name}
                      </Title>
                    </h3>
                    <p className="mt-3 max-w-[52ch] text-[1.02rem] leading-relaxed text-[#3b404a]">{project.description}</p>
                    {project.url && (
                      <a href={project.url} {...ext} className="mt-4 inline-block text-[0.95rem] text-[#2340f0] underline underline-offset-4">
                        {hostOf(project.url)}
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          </Row>
        )}

        {data.skills.length > 0 && (
          <Row label="Tools and skills">
            <p className="max-w-[60ch] text-[1.3rem] leading-[1.6] tracking-[-0.01em]">
              {data.skills.map((skill, i) => (
                <Fragment key={skill}>
                  <span className="whitespace-nowrap">{skill}</span>
                  {i < data.skills.length - 1 && <span className="px-2 text-[#b5bac4]">/</span>}{' '}
                </Fragment>
              ))}
            </p>
          </Row>
        )}

        {data.education.length > 0 && (
          <Row label="Education">
            <ul className="space-y-5">
              {data.education.map((edu, i) => (
                <li key={i} className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[1.2rem] font-bold">{edu.degree}</p>
                    <p className="text-[#6a6f7a]">{edu.institution}</p>
                  </div>
                  <p className="tabular-nums text-[#6a6f7a]">{edu.year}</p>
                </li>
              ))}
            </ul>
          </Row>
        )}

        {extras.length > 0 && (
          <Row label="Recognition">
            <ul className="space-y-3 text-[1.1rem] leading-snug">
              {extras.map((item, i) => (
                <li key={i} className="max-w-[60ch]">{item}</li>
              ))}
            </ul>
          </Row>
        )}

        <footer className="border-t border-[#16181d] pb-12 pt-16 @3xl:pt-24">
          {data.email ? (
            <>
              <p className="text-[1.05rem] text-[#6a6f7a]">Want to work with {firstName(data.name)}?</p>
              <a
                href={`mailto:${data.email}`}
                className="mt-3 block [overflow-wrap:anywhere] text-[clamp(2rem,6.5cqw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-[#2340f0] hover:underline"
              >
                {data.email}
              </a>
            </>
          ) : null}
          <p className="mt-16 text-[0.9rem] text-[#6a6f7a]">© {new Date().getFullYear()} {data.name}</p>
        </footer>
      </div>
    </div>
  );
}
