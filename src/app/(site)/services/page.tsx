import { Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Ask, PageHead } from '@/components/blocks';
import { Scene } from '@/components/three/Scene';
import { Button } from '@/components/ui/button';
import { SERVICES, TONE } from '@/content/site';
import { cn } from '@/lib/cn';
import { Mix } from '@/components/Mix';

export const metadata: Metadata = { title: 'Services', description: 'AI agents, websites and platforms, custom business software, interactive 3D, mobile apps, and cloud care after launch.', alternates: { canonical: '/services' } };
export default function Services() {
  return (<>
    <PageHead title="How we can *help* you" text="Pick one service or mix a few. The same team designs, builds and looks after it." shape="layers" tone="violet" />
    {SERVICES.map((s, i) => <section key={s.id} id={s.id} data-light={TONE[s.id]} className="border-t border-line"><div className="wrap grid items-center gap-x-[6vw] gap-y-6 py-16 lg:grid-cols-2 lg:py-24">
      <div className={cn('relative h-[42svh] lg:h-[68svh]', i % 2 && 'lg:order-2')}><div className="absolute inset-0 bg-[radial-gradient(closest-side,var(--g1),transparent)] opacity-80" /><Scene shape={s.shape} className="absolute inset-0" /></div>
      <div><h2 className="h-lg max-w-[12ch]"><Mix>{s.title}</Mix></h2><p className="lead mt-6 max-w-[52ch]">{s.text}</p><ul className="mt-8 grid gap-3 sm:grid-cols-2">{s.gets.map(g => <li key={g} className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sky" />{g}</li>)}</ul><p className="mt-8 border-l-2 border-blue pl-5 text-soft">Good fit for: {s.fits.charAt(0).toLowerCase() + s.fits.slice(1)}</p><Button asChild variant="line" className="mt-9"><Link href={`/contact?need=${encodeURIComponent(s.title)}`} aria-label={`Ask about ${s.title}`}>Ask about this</Link></Button></div>
    </div></section>)}
    <Ask tone="pink" title="Not sure *which* *one* you need?" text="Describe the problem and we will tell you what it takes, even if the answer is a tool you can buy." />
  </>);
}
