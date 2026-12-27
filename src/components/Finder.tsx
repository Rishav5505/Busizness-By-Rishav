'use client';
import { Search } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import type { Project } from '@/db/schema';
import { cn } from '@/lib/cn';
import { ProjectCard } from './blocks';

/** Search and technology filter above the projects. Without a filter, the normal page shows. */
export function Finder({ work, children }: { work: Project[]; children: React.ReactNode }) {
  const [q, setQ] = useState(''), [tech, setTech] = useState(''), word = useDeferredValue(q.trim().toLowerCase()), n = new Map<string, number>(); work.forEach(p => p.stack.forEach(s => n.set(s, (n.get(s) ?? 0) + 1)));
  const top = [...n].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 7).map(x => x[0]), on = Boolean(word || tech), hits = work.filter(p => (!tech || p.stack.includes(tech)) && (!word || [p.title, p.kind, p.summary, ...p.features, ...p.stack].join(' ').toLowerCase().includes(word)));
  return (<>
    <section className="wrap relative pb-14" aria-label="Find a project"><div className="flex flex-wrap items-center gap-3"><div className="flex min-h-13 w-full items-center gap-3 rounded-xl border border-ink/30 px-4 focus-within:border-sky sm:w-80"><Search className="size-5 shrink-0 text-soft" aria-hidden="true" /><label htmlFor="find" className="sr-only">Search the projects</label><input id="find" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Shop, booking, 3D" className="min-h-12 w-full bg-transparent outline-none placeholder:text-soft" /></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Built with">{top.map(t => <button key={t} type="button" aria-pressed={tech === t} onClick={() => setTech(tech === t ? '' : t)} className={cn('min-h-12 rounded-xl border px-4 transition-colors', tech === t ? 'border-ink bg-ink text-night' : 'border-line hover:bg-ink/10')}>{t}</button>)}</div></div><p role="status" className={on ? 'mt-5 text-soft' : 'sr-only'}>{on ? `${hits.length} ${hits.length === 1 ? 'project' : 'projects'}` : ''}</p></section>
    {on ? <section className="wrap min-h-[50svh] pb-24"><div className="grid gap-x-6 gap-y-14 md:grid-cols-2">{hits.map(p => <ProjectCard key={p.id} p={p} />)}</div>{!hits.length && <p className="lead">Nothing matches. Try another word, or tell us what you are looking for.</p>}</section> : children}
  </>);
}
