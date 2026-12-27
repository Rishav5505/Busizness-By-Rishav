import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { MessageForm } from '@/components/Forms';
import { Rise } from '@/components/fx';
import { AgentDemo } from '@/components/home/AgentDemo';
import { ProcessStory } from '@/components/home/ProcessStory';
import { ServiceField } from '@/components/home/ServiceField';
import { Showcase } from '@/components/home/Showcase';
import { Story } from '@/components/home/Story';
import { WorldCall } from '@/components/home/WorldCall';
import { Portals } from '@/components/Portals';
import { Testimonials } from '@/components/Testimonials';
import { Scene } from '@/components/three/Scene';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { FAQ, SOLUTIONS, STACK, STATEMENT } from '@/content/site';
import { getProjects } from '@/lib/data';
import { ldJson } from '@/lib/util';

const Thumb = ({ p }: { p?: { image: string } }) => p?.image ? <img src={p.image} alt="" width={400} height={250} loading="lazy" className="aspect-16/10 w-full rounded-xl object-cover object-top opacity-80 transition duration-500 ease-glide group-hover:scale-105 group-hover:opacity-100 max-lg:hidden" /> : <span />;
export default async function Home() {
  const work = await getProjects(), real = work.filter(p => !p.isDemo), ring = work.filter(p => p.image).slice(0, 9).map(({ slug, title, kind, color, image }) => ({ slug, title, kind, color, image }));
  return (<>
    <Story />

    {real.length > 0 && <section className="border-y border-line" aria-label="Projects you can open today"><div className="wrap flex flex-wrap items-center gap-x-12 gap-y-1 py-7"><p className="mr-auto text-soft">Projects you can open today</p>{real.slice(0, 5).map(p => <Link key={p.id} href={`/work/${p.slug}`} className="inline-flex min-h-11 items-center text-[1.3rem] font-[560] tracking-[-.03em] text-ink/80 transition-colors hover:text-ink">{p.title}</Link>)}</div></section>}

    <section className="wrap sec"><p data-light className="max-w-[24ch] text-[clamp(1.9rem,5vw,4.6rem)] leading-[1.12] font-[620] tracking-[-.03em] [font-stretch:118%]">{STATEMENT.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p></section>

    <section className="wrap pb-[clamp(80px,10.5vw,160px)]"><div className="split mb-14 lg:mb-6"><Rise text="What we build" className="h-lg" /><p className="lead">Six things we do well. Point at one to see its shape.</p></div><ServiceField /></section>

    <AgentDemo />

    <div className="h-[clamp(80px,10vw,150px)]" />
    {ring.length > 2 && <section aria-labelledby="work-h"><div className="wrap split"><h2 id="work-h" className="h-lg">Work you can open and use</h2><div><p className="lead">Turn the ring, then step inside any project.</p><Link href="/work" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">All {work.length} projects<ArrowRight className="size-5" aria-hidden="true" /></Link></div></div><Showcase items={ring} /></section>}

    {work.some(p => p.slug === 'oasis') && <Portals />}

    <section className="wrap sec"><div className="split mb-14"><Rise text="Built around how your industry works" className="h-lg max-w-[13ch]" /><p className="lead">We start from the daily work, not from a template.</p></div>
      <ul>{SOLUTIONS.map(s => <li key={s.id} className="border-t border-line last:border-b"><Link href={`/solutions#${s.id}`} className="group grid gap-x-12 gap-y-3 py-9 transition-[padding] duration-500 ease-glide lg:grid-cols-[1fr_1fr_200px_auto] lg:items-center lg:hover:pl-6"><h3 className="h-md">{s.title}</h3><p className="text-soft">{s.answer}</p><Thumb p={work.find(p => p.slug === s.projects[0])} /><ArrowUpRight aria-hidden="true" className="size-7 text-soft transition-colors group-hover:text-sky max-lg:hidden" /></Link></li>)}</ul></section>

    <section className="bg-coal"><div className="wrap sec"><div className="split mb-16"><Rise text="Proven tools, chosen for the job" className="h-lg max-w-[12ch]" /><div><p className="lead">Nothing exotic where it is not needed, so your next developer can take over.</p><Link href="/technologies" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">Where we used each one<ArrowRight className="size-5" aria-hidden="true" /></Link></div></div>
      <dl className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{STACK.map(g => <div key={g.group}><dt className="mb-4 text-soft">{g.group}</dt><dd><ul className="grid gap-1.5 text-[1.35rem] leading-snug tracking-[-.02em]">{g.items.map(i => <li key={i.name}>{i.name}</li>)}</ul></dd></div>)}</dl></div></section>

    <ProcessStory />

    <Testimonials />

    <WorldCall />

    <section className="wrap sec grid gap-12 lg:grid-cols-[1fr_1.6fr]"><Rise text="Good questions" className="h-lg lg:sticky lg:top-32 lg:self-start" /><Accordion type="single" collapsible defaultValue="0">{FAQ.map(([q, a], i) => <AccordionItem key={q} value={String(i)}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}</Accordion></section>

    <section className="relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_20%_100%,#1f36a8,transparent_72%),radial-gradient(50%_40%_at_50%_20%,#1a2a78,transparent_75%)]" /><Scene shape="hello" className="h-[46vw] max-h-[620px] min-h-[200px]" /><p className="relative text-center text-[.98rem] text-soft">Tap it. It does not mind.</p><div className="wrap relative grid gap-14 pt-16 pb-[clamp(80px,10.5vw,160px)] lg:grid-cols-[1fr_1.1fr]"><div><Rise text="Tell us what is slowing you down" className="h-lg max-w-[10ch]" /><p className="lead mt-7">Write a few lines, or go straight to a call. We answer every message ourselves.</p><div className="mt-9 flex flex-wrap gap-3"><Button asChild variant="light"><Link href="/contact#call">Book a call</Link></Button><Button asChild variant="line"><Link href="/contact">Full project form</Link></Button></div></div><div className="glass rounded-3xl p-6 sm:p-10"><MessageForm /></div></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }} />
  </>);
}
