'use client';

import { useState } from 'react';
import type { Education, Experience, ProfileLink, Project, ResumeData } from '@/lib/types';
import { Field, ListEditor, Panel } from './fields';

const fromLines = (text: string) => text.split('\n').map((s) => s.trim()).filter(Boolean);

/** Textarea of one item per line. Keeps the raw text locally so Enter and blank lines work while typing. */
function LinesField({ label, rows, items, onChange }: { label: string; rows: number; items?: string[]; onChange: (items: string[]) => void }) {
  const [text, setText] = useState(() => (items ?? []).join('\n'));
  return (
    <Field label={label} multiline rows={rows} value={text} onChange={(v) => { setText(v); onChange(fromLines(v)); }} />
  );
}

export default function ContentForm({ data, onChange }: { data: ResumeData; onChange: (data: ResumeData) => void }) {
  const set = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => onChange({ ...data, [key]: value });

  return (
    <>
      <Panel title="About you">
        <Field label="Name" value={data.name} onChange={(v) => set('name', v)} />
        <Field label="Headline" value={data.tagline} onChange={(v) => set('tagline', v)} placeholder="e.g. Full-stack developer" />
        <Field label="Short bio" multiline rows={5} value={data.bio} onChange={(v) => set('bio', v)} hint="Two to four sentences, written in the first person." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" type="email" value={data.email ?? ''} onChange={(v) => set('email', v)} />
          <Field label="Location" value={data.location ?? ''} onChange={(v) => set('location', v)} placeholder="City, Country" />
        </div>
      </Panel>

      <Panel title="Links" description="GitHub, LinkedIn, LeetCode, your blog…">
        <ListEditor<ProfileLink>
          items={data.links ?? []}
          onChange={(v) => set('links', v)}
          blank={{ label: '', url: '' }}
          addLabel="Add link"
          itemTitle={(l) => l.label || l.url}
          render={(l, update) => (
            <>
              <Field label="Label" value={l.label} onChange={(v) => update({ label: v })} placeholder="GitHub" />
              <Field label="URL" value={l.url} onChange={(v) => update({ url: v })} placeholder="https://github.com/you" />
            </>
          )}
        />
      </Panel>

      <Panel title="Projects" description="Put your strongest work first.">
        <ListEditor<Project>
          items={data.projects}
          onChange={(v) => set('projects', v)}
          blank={{ name: '', description: '', url: '' }}
          addLabel="Add project"
          itemTitle={(p) => p.name}
          render={(p, update) => (
            <>
              <Field label="Project name" value={p.name} onChange={(v) => update({ name: v })} />
              <Field label="What it does and what you did" multiline rows={3} value={p.description} onChange={(v) => update({ description: v })} />
              <Field label="Link" value={p.url} onChange={(v) => update({ url: v })} placeholder="https://github.com/you/project" />
            </>
          )}
        />
      </Panel>

      <Panel title="Experience">
        <ListEditor<Experience>
          items={data.experience}
          onChange={(v) => set('experience', v)}
          blank={{ company: '', role: '', startDate: '', endDate: '', description: '' }}
          addLabel="Add role"
          itemTitle={(e) => [e.role, e.company].filter(Boolean).join(' at ')}
          render={(e, update) => (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Role" value={e.role} onChange={(v) => update({ role: v })} />
                <Field label="Company" value={e.company} onChange={(v) => update({ company: v })} />
                <Field label="Start" value={e.startDate} onChange={(v) => update({ startDate: v })} placeholder="Jun 2025" />
                <Field label="End" value={e.endDate} onChange={(v) => update({ endDate: v })} placeholder="Present" />
              </div>
              <Field label="What you did" multiline rows={4} value={e.description} onChange={(v) => update({ description: v })} hint="One achievement per line becomes a bullet point." />
            </>
          )}
        />
      </Panel>

      <Panel title="Skills">
        <Field
          label="Skills, separated by commas"
          multiline
          rows={3}
          value={data.skills.join(', ')}
          onChange={(v) => set('skills', v.split(',').map((s) => s.trimStart()).filter((s, i, all) => s || i === all.length - 1))}
        />
      </Panel>

      <Panel title="Education">
        <ListEditor<Education>
          items={data.education}
          onChange={(v) => set('education', v)}
          blank={{ institution: '', degree: '', year: '' }}
          addLabel="Add education"
          itemTitle={(e) => e.degree || e.institution}
          render={(e, update) => (
            <>
              <Field label="Degree" value={e.degree} onChange={(v) => update({ degree: v })} />
              <Field label="Institution" value={e.institution} onChange={(v) => update({ institution: v })} />
              <Field label="Year" value={e.year} onChange={(v) => update({ year: v })} />
            </>
          )}
        />
      </Panel>

      <Panel title="Achievements and certifications" description="One per line.">
        <LinesField label="Achievements" rows={3} items={data.achievements} onChange={(v) => set('achievements', v)} />
        <LinesField label="Certifications" rows={2} items={data.certifications} onChange={(v) => set('certifications', v)} />
      </Panel>
    </>
  );
}
