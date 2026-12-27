import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { MessageForm } from '@/components/Forms';
import { Rise } from '@/components/fx';
import { AgentDemo } from '@/components/home/AgentDemo';
import { Planner } from '@/components/home/Planner';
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
import { split, Steps } from '@/components/Mix';
import { ldJson } from '@/lib/util';
import { Mix } from '@/components/Mix';

const Thumb = ({ p }: { p?: { image: string } }) => p?.image ? <img src={p.image} alt="" width={400} height={250} loading="lazy" className="aspect-16/10 w-full rounded-xl object-cover object-top opacity-80 transition duration-500 ease-glide group-hover:scale-105 group-hover:opacity-100 max-lg:hidden" /> : <span />;
export default async function Home() {
  const work = await getProjects(), real = work.filter(p => !p.isDemo), ring = work.filter(p => p.image).slice(0, 9).map(({ slug, title, kind, color, image }) => ({ slug, title, kind, color, image }));
  return (<>
    <Story />

    {real.length > 0 && <section className="border-y border-line" aria-label="Projects you can open today"><div className="wrap flex flex-wrap items-center gap-x-12 gap-y-1 py-7"><p className="mr-auto text-soft">Projects you can open today</p>{real.slice(0, 5).map(p => <Link key={p.id} href={`/work/${p.slug}`} className="inline-flex min-h-11 items-center text-[1.3rem] font-[560] tracking-[-.03em] text-ink/80 transition-colors hover:text-ink">{p.title}</Link>)}</div></section>}

    <section className="wrap py-[clamp(110px,15vw,240px)]"><p data-words className="big caps mx-auto max-w-[19ch] text-center text-[clamp(2.05rem,6.3vw,6rem)]">{split(STATEMENT).map(({ word, alt }, i) => <span key={i} className={alt ? 'alt' : undefined}>{word} </span>)}</p></section>

    <section className="wrap pb-[clamp(80px,10.5vw,160px)]"><div className="split mb-14 lg:mb-6"><Rise text="What can we *build* for you?" className="h-lg" /><p className="lead">Choose one and watch the blocks change.</p></div><ServiceField /></section>

    <AgentDemo />

    <div className="h-[clamp(80px,10vw,150px)]" />
    {ring.length > 2 && <section aria-labelledby="work-h"><div className="wrap split"><h2 id="work-h" className="h-lg"><Mix>Open our *work* and try it</Mix></h2><div><p className="lead">Drag the ring to look around.</p><Link href="/work" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">All {work.length} projects<ArrowRight className="size-5" aria-hidden="true" /></Link></div></div><Showcase items={ring} /></section>}

    {work.some(p => p.slug === 'oasis') && <Portals />}

    <div className="h-[clamp(70px,11vw,170px)]" /><div className="paper"><Steps className="text-night" />
    <section className="wrap sec"><div className="split mb-14"><Rise text="Made for the way *you* *work*" className="h-lg max-w-[13ch]" /><p className="lead">Find your industry and see what we would build.</p></div>
      <ul>{SOLUTIONS.map(s => <li key={s.id} className="border-t border-line last:border-b"><Link href={`/solutions#${s.id}`} className="group grid gap-x-12 gap-y-3 py-9 transition-[padding] duration-500 ease-glide lg:grid-cols-[1fr_1fr_200px_auto] lg:items-center lg:hover:pl-6"><h3 className="h-md">{s.title}</h3><p className="text-soft">{s.answer}</p><Thumb p={work.find(p => p.slug === s.projects[0])} /><ArrowUpRight aria-hidden="true" className="size-7 text-soft transition-colors group-hover:text-sky max-lg:hidden" /></Link></li>)}</ul></section>

    <section className="overflow-hidden border-t border-line pt-[clamp(64px,8vw,120px)] pb-[clamp(190px,24vw,380px)]"><div className="wrap split mb-12"><Rise text="The *tools* behind it" className="h-lg" /><Link href="/technologies" className="inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">See where we used each one<ArrowRight className="size-5" aria-hidden="true" /></Link></div>
      <div className="rolls grid gap-3">{[STACK.slice(0, 3), STACK.slice(3)].map((g, k) => <div key={k} className={k ? 'roll back' : 'roll'}>{[0, 1].map(c => <ul key={c} aria-hidden={c > 0} className="flex gap-3 pr-3 motion-reduce:flex-wrap">{g.flatMap(x => x.items).map(x => <li key={x.name} className="big rounded-xl border border-line px-7 py-4 text-[clamp(1.2rem,2.2vw,1.9rem)] leading-none whitespace-nowrap">{x.name}</li>)}</ul>)}</div>)}</div></section>

    <Steps className="-bottom-px! text-[#07080b]" /></div>

    <ProcessStory />

    <Planner />

    <Testimonials />

    <WorldCall />

    <div className="h-[clamp(70px,11vw,170px)]" /><div className="paper"><Steps className="text-night" /><section className="wrap sec grid gap-12 pb-[clamp(170px,22vw,340px)]! lg:grid-cols-[1fr_1.4fr]"><Rise text="*Questions* people ask first" className="h-lg lg:sticky lg:top-32 lg:self-start" /><Accordion type="single" collapsible defaultValue="0">{FAQ.map(([q, a], i) => <AccordionItem key={q} value={String(i)}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}</Accordion></section><Steps className="-bottom-px! text-[#07080b]" /></div>

    <section className="relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(50%_38%_at_24%_60%,var(--g2),transparent_72%),radial-gradient(50%_40%_at_50%_20%,var(--g1),transparent_75%)]" /><Scene shape="hello" className="h-[46vw] max-h-[620px] min-h-[200px]" /><p className="relative text-center text-[.98rem] text-soft">Tap it. It does not mind.</p><div className="wrap relative grid gap-14 pt-16 pb-[clamp(80px,10.5vw,160px)] lg:grid-cols-[1fr_1.1fr]"><div><Rise text="Let’s build something *useful*" className="h-lg max-w-[10ch]" /><p className="lead mt-7">Send a few lines or book a call. A person reads and answers every message.</p><div className="mt-9 flex flex-wrap gap-3"><Button asChild variant="light"><Link href="/contact#call">Book a call</Link></Button><Button asChild variant="line"><Link href="/contact">Full project form</Link></Button></div></div><div className="glass rounded-3xl p-6 sm:p-10"><MessageForm /></div></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }} />
  </>);
}
