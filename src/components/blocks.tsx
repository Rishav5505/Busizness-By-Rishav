import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { Project } from '@/db/schema';
import { Cubes } from './Cubes';
import { Magnetic, Rise, Tilt } from './fx';
import { Scene } from './three/Scene';
import type { Tone } from '@/content/look';
import type { ShapeName } from './three/shapes';
import { SaveButton } from './Saved';
import { Shots } from './Shots';
import { Button } from './ui/button';

/** Top of every inner page */
export function PageHead({ title, text, shape, tone, children }: { tone?: Tone; title: string; text: string; shape?: ShapeName; children?: React.ReactNode }) {
  return (
    <section data-light={tone} className="relative overflow-hidden pt-36 pb-16 sm:pt-52 sm:pb-24"><div className="absolute inset-0 bg-[radial-gradient(50%_70%_at_78%_30%,var(--g1),transparent_72%)]" />
      <Cubes set="c" />
      {shape && <Scene shape={shape} className="-mt-8 mb-2 h-[72vw] max-h-[420px] lg:absolute! lg:inset-y-0 lg:right-[-8%] lg:m-0 lg:h-auto lg:max-h-none lg:w-[58%]" />}
      <div className="wrap relative"><Rise as="h1" text={title} now className="h-page max-w-[12ch]" /><p className="lead mt-7 max-w-[42ch]">{text}</p>{children && <div className="mt-9">{children}</div>}</div></section>
  );
}
export function Ask({ tone = 'violet', title = 'Have a *project* in mind?', text = 'Tell us about it. You get a straight answer on whether we can help, and a written plan if we can.' }: { tone?: Tone; title?: string; text?: string }) {
  return (
    <section data-light={tone} className="relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(60%_48%_at_50%_50%,var(--g1),transparent_70%)]" /><Scene shape="wave" className="absolute! inset-0 opacity-90 [mask-image:linear-gradient(transparent,#000_16%,#000_72%,transparent_98%)]" /><div className="absolute inset-0 bg-[radial-gradient(46%_46%_at_50%_50%,#07080bd9,#07080b66_60%,transparent)] max-lg:bg-[linear-gradient(transparent,#07080bd9_26%,#07080bd9_74%,transparent)]" /><div className="wrap relative py-[clamp(120px,14vw,220px)] text-center"><Rise text={title} className="h-lg mx-auto max-w-[14ch]" /><p className="lead mx-auto mt-7">{text}</p><div className="mt-10 flex flex-wrap justify-center gap-3"><Magnetic><Button asChild variant="light"><Link href="/contact">Start a project<ArrowRight aria-hidden="true" /></Link></Button></Magnetic><Magnetic><Button asChild variant="line"><Link href="/contact#call">Book a call</Link></Button></Magnetic></div></div></section>
  );
}
export function ProjectCard({ p, eager }: { p: Project; eager?: boolean }) {
  return (
    <div className="relative"><Link href={`/work/${p.slug}`} className="group block"><Tilt><div className="overflow-hidden rounded-3xl p-[clamp(18px,3.4vw,52px)]" style={{ background: `radial-gradient(90% 90% at 50% 110%, color-mix(in oklab, ${p.color} 62%, #0d0f14), #12151d 80%)` }}><div className="transition-transform duration-700 ease-glide group-hover:-translate-y-2"><Shots p={p} eager={eager} /></div></div></Tilt>
      <div className="mt-5 flex items-start justify-between gap-4"><div><h3 className="h-md">{p.title}</h3><p className="mt-1.5 text-soft">{p.kind}{p.isDemo && ', concept demo'}</p></div><ArrowUpRight aria-hidden="true" className="mt-1 size-7 text-soft transition-transform duration-500 ease-glide group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-sky" /></div></Link><SaveButton slug={p.slug} title={p.title} className="absolute top-3 right-3" /></div>
  );
}
