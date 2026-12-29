import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { MessageForm } from '@/components/Forms';
import { Rise } from '@/components/fx';
import { Checkup } from '@/components/Checkup';
import { Cubes } from '@/components/Cubes';
import { AgentDemo } from '@/components/home/AgentDemo';
import { Drums } from '@/components/home/Drums';
import { Planner } from '@/components/home/Planner';
import { ProcessStory } from '@/components/home/ProcessStory';
import { ShapeList } from '@/components/home/ShapeList';
import { Showcase } from '@/components/home/Showcase';
import { Story } from '@/components/home/Story';
import { WorldCall } from '@/components/home/WorldCall';
import { WriteBlocks } from '@/components/WriteBlocks';
import { Portals } from '@/components/Portals';
import { callTurn } from '@/app/call-action';
import { CallPanel } from '@/components/call/CallPanel';
import { HELLO } from '@/lib/call/brain';
import { modelIsOn } from '@/lib/call/model';
import { Wall } from '@/components/Wall';
import { Testimonials } from '@/components/Testimonials';
import { Scene } from '@/components/three/Scene';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { FAQ, SERVICES, SOLUTIONS, TONE } from '@/content/site';
import { getProjects, getSettings } from '@/lib/data';
import { Steps } from '@/components/Mix';
import { getReviews } from '@/lib/rooms';
import { ldJson } from '@/lib/util';
import { Mix } from '@/components/Mix';

export default async function Home() {
  const [work, reviews, { brand }] = await Promise.all([getProjects(), getReviews(), getSettings()]), real = work.filter(p => !p.isDemo), wall = work.filter(p => p.image).map(({ slug, title, kind, color, image }) => ({ slug, title, kind, color, image })), ring = wall.slice(0, 12);
  return (<>
    <Story />

    <section data-light="violet" className="relative overflow-hidden pt-[clamp(48px,6vw,90px)] pb-[clamp(64px,8vw,120px)]"><div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_28%_55%,var(--g1),transparent)]" /><div className="wrap relative"><div className="mb-8 grid items-end gap-x-10 gap-y-4 lg:grid-cols-[1.5fr_1fr]"><Rise text="Call *Shruti* right here" className="h-lg" /><p className="lead">Speak in English or Hindi. She answers questions, books calls, takes messages and checks your website.</p></div><div id="shruti" className="scroll-mt-24"><CallPanel hello={HELLO(brand)} turn={callTurn} openMic={modelIsOn()} /></div></div></section>

    {real.length > 0 && <section className="border-y border-line" aria-label="Projects you can open today"><div className="wrap flex flex-wrap items-center gap-x-12 gap-y-1 py-7"><p className="mr-auto text-soft">Projects you can open today</p>{real.slice(0, 5).map(p => <Link key={p.id} href={`/work/${p.slug}`} className="inline-flex min-h-11 items-center text-[1.3rem] font-[560] tracking-[-.03em] text-ink/80 transition-colors hover:text-ink">{p.title}</Link>)}</div></section>}

    <section className="relative pt-[clamp(60px,8vw,120px)] pb-[clamp(80px,10.5vw,160px)]"><Cubes set="a" /><div className="wrap relative"><div className="split mb-14 lg:mb-6"><Rise text="What can we *build* for you?" className="h-lg" /><p className="lead">Choose one and watch the blocks change.</p></div><ShapeList items={SERVICES.map(x => ({ href: `/services#${x.id}`, title: x.title, line: x.line, shape: x.shape, tone: TONE[x.id] }))} /></div></section>

    <div data-light="violet"><AgentDemo /></div>

    <div className="h-[clamp(80px,10vw,150px)]" />
    {ring.length > 2 && <section aria-labelledby="work-h"><div className="wrap split"><h2 id="work-h" className="h-lg"><Mix>Open our *work* and try it</Mix></h2><div><p className="lead">Turn the ring to look around.</p><Link href="/work" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">All {work.length} projects<ArrowRight className="size-5" aria-hidden="true" /></Link></div></div><Showcase items={ring} /></section>}

    {work.some(p => p.slug === 'oasis') && <Portals slug="oasis" />}

    {wall.length > 7 && <Wall items={wall}><Rise text="Shops, clinics, HR, travel. *All* *built* here" className="h-lg max-w-[15ch]" /><p className="lead mt-6 max-w-[34ch]">{work.length} projects on one wall. Pick any screen to look inside.</p><Button asChild variant="light" className="mt-8"><Link href="/work">Search all projects<ArrowRight aria-hidden="true" /></Link></Button></Wall>}

    <div className="h-[clamp(70px,11vw,170px)]" /><div className="paper"><Steps className="text-night" />
    <section className="wrap sec"><div className="split mb-14"><Rise text="Made for the way *you* *work*" className="h-lg max-w-[13ch]" /><p className="lead">Find your industry and see what we would build.</p></div>
      <ShapeList flip items={SOLUTIONS.map(x => ({ href: `/solutions#${x.id}`, title: x.title, line: x.answer, shape: x.shape, tone: TONE[x.id] }))} /></section>

    <section className="overflow-hidden border-t border-line pt-[clamp(64px,8vw,120px)] pb-[clamp(150px,18vw,290px)]"><div className="wrap split mb-12"><Rise text="The *tools* behind it" className="h-lg" /><Link href="/technologies" className="inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">See where we used each one<ArrowRight className="size-5" aria-hidden="true" /></Link></div>
      <Drums /></section>

    <Steps className="-bottom-px! text-[#07080b]" /></div>

    <ProcessStory />

    <div data-light="pink"><Planner /></div>

    <section className="relative overflow-hidden bg-coal" id="check" data-light="green"><div className="absolute inset-0 bg-[radial-gradient(46%_80%_at_82%_44%,var(--g1),transparent_74%)]" /><div className="wrap sec relative"><Rise text="Is your website *working* for you?" className="h-lg max-w-[14ch]" /><p className="lead mt-5 mb-9">Type its address. You get fourteen checks in plain words.</p><Checkup /></div></section>

    <Testimonials reviews={reviews} />

    <div data-light="sea"><WorldCall /></div>

    <div className="h-[clamp(70px,11vw,170px)]" /><div className="paper"><Steps className="text-night" /><section data-light="orange" className="wrap sec grid gap-12 pb-[clamp(170px,22vw,340px)]! lg:grid-cols-[1fr_1.4fr]"><div className="lg:sticky lg:top-28 lg:self-start"><Rise text="*Questions* people ask first" className="h-lg" /><Scene shape="ask" className="mt-4 h-[74vw] max-h-[460px] lg:h-[52svh]" /></div><Accordion type="single" collapsible defaultValue="0">{FAQ.map(([q, a], i) => <AccordionItem key={q} value={String(i)}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}</Accordion></section><Steps className="-bottom-px! text-[#07080b]" /></div>

    <section className="relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(50%_38%_at_24%_60%,var(--g2),transparent_72%),radial-gradient(50%_40%_at_50%_20%,var(--g1),transparent_75%)]" /><Cubes set="c" /><div className="relative pt-10"><WriteBlocks /></div><div className="wrap relative grid gap-14 pt-16 pb-[clamp(80px,10.5vw,160px)] lg:grid-cols-[1fr_1.1fr]"><div><Rise text="Let’s build something *useful*" className="h-lg max-w-[10ch]" /><p className="lead mt-7">Send a few lines or book a call. A person reads and answers every message.</p><div className="mt-9 flex flex-wrap gap-3"><Button asChild variant="light"><Link href="/contact#call">Book a call</Link></Button><Button asChild variant="line"><Link href="/contact">Full project form</Link></Button></div></div><div className="glass rounded-3xl p-6 sm:p-10"><MessageForm /></div></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }} />
  </>);
}
