'use client';
import { Search } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { SOLUTIONS } from '@/content/site';
import type { Project } from '@/db/schema';
import { cn } from '@/lib/cn';
import { ProjectCard } from './blocks';

const SHOW = [['', 'All'], ['live', 'Live'], ['demo', 'Concept demos']] as const, pick = 'min-h-13 w-full rounded-xl border border-ink/30 bg-night px-4 focus:border-sky sm:w-auto';
/** Search and filters above the projects. Without a filter, the normal page shows. */
export function Finder({ work, children }: { work: Project[]; children: React.ReactNode }) {
  const [q, setQ] = useState(''), [tech, setTech] = useState(''), [field, setField] = useState(''), [show, setShow] = useState(''), word = useDeferredValue(q.trim().toLowerCase()), n = new Map<string, number>(); work.forEach(p => p.stack.forEach(s => n.set(s, (n.get(s) ?? 0) + 1)));
  const top = [...n].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]), on = Boolean(word || tech || field || show), slugs = SOLUTIONS.find(s => s.id === field)?.projects;
  const hits = work.filter(p => (!tech || p.stack.includes(tech)) && (!slugs || slugs.includes(p.slug)) && (!show || (show === 'demo' ? p.isDemo : !p.isDemo && p.liveUrl)) && (!word || [p.title, p.kind, p.summary, ...p.features, ...p.stack].join(' ').toLowerCase().includes(word)));
  return (<>
    <section className="wrap relative pb-14" aria-label="Find a project"><div className="flex flex-wrap items-center gap-3"><div className="flex min-h-13 w-full items-center gap-3 rounded-xl border border-ink/30 px-4 focus-within:border-sky sm:w-72"><Search className="size-5 shrink-0 text-soft" aria-hidden="true" /><label htmlFor="find" className="sr-only">Search the projects</label><input id="find" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Shop, booking, 3D" className="min-h-12 w-full bg-transparent outline-none placeholder:text-soft" /></div>
      <select aria-label="Industry" value={field} onChange={e => setField(e.target.value)} className={pick}><option value="">Every industry</option>{SOLUTIONS.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
      <select aria-label="Built with" value={tech} onChange={e => setTech(e.target.value)} className={pick}><option value="">Any technology</option>{top.map(t => <option key={t}>{t}</option>)}</select>
      <div className="flex rounded-xl border border-ink/30 p-1 max-sm:w-full" role="group" aria-label="Show">{SHOW.map(([k, t]) => <button key={t} type="button" aria-pressed={show === k} onClick={() => setShow(k)} className={cn('min-h-11 grow rounded-lg px-4 transition-colors', show === k ? 'bg-ink text-night' : 'hover:bg-ink/10')}>{t}</button>)}</div></div>
      <p role="status" className={on ? 'mt-5 text-soft' : 'sr-only'}>{on ? `${hits.length} ${hits.length === 1 ? 'project' : 'projects'}` : ''}</p></section>
    {on ? <section className="wrap min-h-[50svh] pb-24"><div className="grid gap-x-6 gap-y-14 md:grid-cols-2">{hits.map(p => <ProjectCard key={p.id} p={p} />)}</div>{!hits.length && <p className="lead">Nothing matches. Try another word, or tell us what you are looking for.</p>}</section> : children}
  </>);
}
