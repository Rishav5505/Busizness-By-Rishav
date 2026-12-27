'use client';
import { ArrowRight, Heart } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Project } from '@/db/schema';
import { cn } from '@/lib/cn';
import { toggleSaved, useSaved } from '@/lib/saved';
import { ProjectCard } from './blocks';
import { Button } from './ui/button';

export function SaveButton({ slug, title, wide, className }: { slug: string; title: string; wide?: boolean; className?: string }) {
  const on = useSaved().includes(slug);
  return <button type="button" aria-pressed={on} aria-label={wide ? undefined : `Save ${title}`} onClick={() => toggleSaved(slug)} className={cn('inline-flex min-h-12 items-center justify-center gap-2 rounded-xl transition-colors', wide ? 'border border-ink/30 px-6 font-[620] hover:bg-ink/10' : 'size-12 bg-night/75 text-white backdrop-blur-md hover:bg-night', className)}><Heart aria-hidden="true" className={cn('size-5 transition-transform duration-300', on && 'scale-115 fill-[#ff5a6e] text-[#ff5a6e]')} />{wide && (on ? 'Saved' : 'Save')}</button>;
}

/** Appears once something is saved, and follows the visitor to every page */
export function SavedBar() {
  const n = useSaved().length, path = usePathname(); if (!n || path === '/saved') return null;
  return <Link href="/saved" className="saved-bar"><Heart aria-hidden="true" className="size-5 fill-[#ff5a6e] text-[#ff5a6e]" />{n} saved</Link>;
}

/** The saved projects, a table that compares them and a way to send the list with an enquiry */
export function SavedList({ work }: { work: Project[] }) {
  const saved = useSaved(), got = saved.map(s => work.find(p => p.slug === s)).filter(p => p !== undefined);
  if (!got.length) return <section className="wrap pb-32"><p className="lead max-w-[44ch]">Nothing saved yet. Press the heart on any project and it will wait for you here.</p><Button asChild className="mt-8"><Link href="/work">See the projects<ArrowRight aria-hidden="true" /></Link></Button></section>;
  const plan = `I liked these projects: ${got.map(p => `${p.title} (${p.kind})`).join(', ')}.\n\nWhat I need: `, rows: [string, (p: Project) => React.ReactNode][] = [['Type', p => p.kind], ['Status', p => p.isDemo ? 'Concept demo' : p.liveUrl ? 'Live' : 'Case study'], ['What it does', p => <ul className="grid gap-2">{p.features.map(f => <li key={f}>{f}</li>)}</ul>], ['Built with', p => p.stack.join(', ')]];
  return (<>
    <section className="wrap pb-20"><div className="mb-10 flex flex-wrap items-center gap-4"><Button asChild><Link href={`/contact?plan=${encodeURIComponent(plan)}#project`}>Send this list with your idea<ArrowRight aria-hidden="true" /></Link></Button><p className="text-soft">The list stays in this browser until you send it.</p></div><div className="grid gap-x-6 gap-y-14 md:grid-cols-2">{got.map(p => <ProjectCard key={p.id} p={p} />)}</div></section>
    {got.length > 1 && <section className="wrap pb-32" aria-labelledby="cmp"><h2 id="cmp" className="h-lg mb-10">Side by side</h2><div className="overflow-x-auto rounded-3xl border border-line" tabIndex={0} role="region" aria-labelledby="cmp" data-lenis-prevent><table className="w-full border-collapse text-left align-top"><thead><tr className="border-b border-line"><td className="p-5" />{got.map(p => <th key={p.id} scope="col" className="min-w-[230px] p-5 text-[1.3rem] font-[620]"><Link href={`/work/${p.slug}`} className="underline-offset-4 hover:underline">{p.title}</Link></th>)}</tr></thead><tbody>{rows.map(([t, f]) => <tr key={t} className="border-b border-line last:border-0"><th scope="row" className="min-w-[120px] p-5 align-top font-[500] text-soft">{t}</th>{got.map(p => <td key={p.id} className="p-5 align-top">{f(p)}</td>)}</tr>)}</tbody></table></div></section>}
  </>);
}
