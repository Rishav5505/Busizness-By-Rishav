import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Ask, PageHead } from '@/components/blocks';
import { Shots } from '@/components/Shots';
import { Turntable } from '@/components/Turntable';
import { SOLUTIONS, TONE } from '@/content/site';
import { getProjects } from '@/lib/data';
import { Mix } from '@/components/Mix';

export const metadata: Metadata = { title: 'Solutions by industry', description: 'Software for education, travel and rentals, retail and commerce, clinics, property, services and business operations.', alternates: { canonical: '/solutions' } };
export default async function Solutions() {
  const work = await getProjects();
  return (<>
    <PageHead title="Solutions for your industry" text="Every business has its own daily headaches. These are the ones we know best, and how we fix them." shape="screen" tone="sea" />
    {SOLUTIONS.map(s => { const has = s.projects.map(k => work.find(p => p.slug === k)).filter(p => p !== undefined); return (
      <section key={s.id} id={s.id} data-light={TONE[s.id]} className="border-t border-line bg-[radial-gradient(46%_70%_at_82%_50%,var(--g1),transparent_72%)]"><div className="wrap grid gap-x-[6vw] gap-y-12 py-16 lg:grid-cols-2 lg:py-24">
        <div><h2 className="h-lg max-w-[11ch]"><Mix>{s.title}</Mix></h2><dl className="mt-9 grid gap-7"><div><dt className="text-soft">The problem</dt><dd className="mt-1 text-[1.2rem] leading-snug">{s.problem}</dd></div><div><dt className="text-soft">What we build</dt><dd className="mt-1 text-[1.2rem] leading-snug">{s.answer}</dd></div><div><dt className="text-soft">Usual parts</dt><dd className="mt-2"><ul className="flex flex-wrap gap-2">{s.parts.map(x => <li key={x} className="rounded-xl border border-line px-4 py-2">{x}</li>)}</ul></dd></div></dl></div>
        {has.length > 0 && <div><Link href={`/work/${has[0].slug}`} className="group block"><Shots p={has[0]} /><span className="mt-5 inline-flex items-center gap-2 text-sky underline-offset-4 group-hover:underline">See {has[0].title}<ArrowRight className="size-5" aria-hidden="true" /></span></Link>{has.length > 1 && <p className="mt-2 text-soft">Also: {has.slice(1).map((p, i) => <span key={p.id}>{i > 0 && ', '}<Link href={`/work/${p.slug}`} className="inline-block py-1.5 text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">{p.title}</Link></span>)}</p>}</div>}
      </div>{s.id === 'commerce' && work.some(p => p.slug === 'furniture') && <Turntable />}</section>); })}
    <Ask tone="orange" title="Do you work in a *different* industry?" text="Most of what we build starts from a conversation about how your day works." />
  </>);
}
