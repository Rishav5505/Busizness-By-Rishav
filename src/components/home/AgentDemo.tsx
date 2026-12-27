'use client';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Database, FileText, LoaderCircle, MessageSquare, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Cubes } from '@/components/Cubes';
import { Rise } from '@/components/fx';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type Step = { icon: typeof Search; doing: string; done: string; detail: string };
type Case = { ask: string; steps: Step[]; answer: string; sources: string[]; approve?: string };
const read: Step = { icon: MessageSquare, doing: 'Reading the question', done: 'Understood the question', detail: '' };
const CASES: Case[] = [
  { ask: 'My chair arrived with a scratch. Can I return it?', steps: [{ ...read, detail: 'Topic: return, damaged item' }, { icon: Search, doing: 'Searching company documents', done: 'Found 2 matching documents', detail: 'Returns policy, section 3. Damage guide, page 1' }, { icon: Database, doing: 'Looking up the order', done: 'Checked order 1042', detail: 'Delivered 4 days ago. Within the 14-day limit' }], answer: 'Sorry about the scratch. Your order is inside the 14-day return limit, so you can choose a replacement or a full refund. Pickup is free for damaged items.', sources: ['Returns policy, section 3', 'Order 1042'], approve: 'Book the free pickup' },
  { ask: 'Do you have the grey sofa in stock?', steps: [{ ...read, detail: 'Topic: stock, grey sofa' }, { icon: Database, doing: 'Checking the warehouse list', done: 'Read live stock', detail: 'Grey: 3 in the warehouse. Navy: 0' }, { icon: Search, doing: 'Checking delivery times', done: 'Found the delivery table', detail: 'In stock: 5 to 7 days' }], answer: 'Yes, we have three grey sofas ready to ship. Delivery takes 5 to 7 days. The navy one is sold out at the moment.', sources: ['Stock list', 'Delivery table'] },
  { ask: 'Give me 60% off or I will cancel.', steps: [{ ...read, detail: 'Topic: discount request' }, { icon: ShieldCheck, doing: 'Checking the rules', done: 'Stopped by a rule', detail: 'Discounts above 10% need a manager' }], answer: 'I cannot approve that discount myself. I can offer 10% today, or pass your request to a manager who will reply by email.', sources: ['Pricing rules'], approve: 'Pass it to a manager' },
];

/** A scripted example of how we build assistants: look things up, show sources, and ask before acting. */
export function AgentDemo() {
  const [pick, setPick] = useState(0), [at, setAt] = useState(0), [typed, setTyped] = useState(0), [ok, setOk] = useState(false), [run, setRun] = useState(0), [seen, setSeen] = useState(false), box = useRef<HTMLDivElement>(null), calm = useReducedMotion();
  const c = CASES[pick], total = c.steps.length, words = c.answer.split(' '), finished = typed >= words.length;
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .35 }); io.observe(box.current!); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!seen) return; if (calm) { setAt(total); setTyped(999); return; }
    if (at < total) { const t = setTimeout(() => setAt(at + 1), at ? 1250 : 900); return () => clearTimeout(t); }
    if (typed < words.length) { const t = setTimeout(() => setTyped(typed + 1), 48); return () => clearTimeout(t); }
  }, [seen, at, typed, total, words.length, calm, run]);
  const start = (i: number) => { setPick(i); setAt(0); setTyped(0); setOk(false); setRun(run + 1); setSeen(true); };
  return (
    <section className="relative overflow-hidden bg-coal"><div className="absolute inset-0 bg-[radial-gradient(50%_60%_at_85%_60%,var(--g3),transparent_75%)]" /><Cubes set="b" /><div className="wrap sec relative grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-[6vw]">
      <div><Rise text="See an *AI* *assistant* at work" className="h-lg max-w-[11ch]" /><p className="lead mt-6">Pick a question. The assistant checks your documents, shows its sources and asks before it does anything.</p>
        <div className="mt-8 grid gap-2.5">{CASES.map((x, i) => <button key={x.ask} type="button" aria-pressed={pick === i} onClick={() => start(i)} className={cn('min-h-14 rounded-2xl border px-5 py-3.5 text-left leading-snug transition-colors duration-300', pick === i ? 'border-blue bg-blue/20' : 'border-line hover:bg-ink/8')}>{x.ask}</button>)}</div></div>
      <div ref={box} className="glass flex min-h-[560px] flex-col self-start rounded-3xl p-5 sm:p-8"><div className="mb-6 flex items-center justify-between gap-4"><p className="text-soft">Example with sample data</p><button type="button" onClick={() => start(pick)} className="flex min-h-11 items-center gap-2 rounded-xl px-3 hover:bg-ink/10"><RotateCcw className="size-4" aria-hidden="true" />Replay</button></div>
        <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-blue px-5 py-3 text-white">{c.ask}</p>
        <ul className="mt-6 grid gap-1" key={run}>{c.steps.map((s, i) => { const done = i < at, now = i === at && seen; if (!done && !now) return null; const I = s.icon; return <motion.li key={i} initial={calm ? false : { opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4 }} className="grid grid-cols-[40px_1fr_24px] items-center gap-3 py-2"><span className={cn('grid size-10 place-items-center rounded-xl transition-colors', done ? 'bg-ink/10 text-sky' : 'bg-ink/5 text-soft')}><I className="size-5" aria-hidden="true" /></span><span className="leading-snug">{done ? s.done : s.doing}{done && <span className="block text-[.95rem] text-soft">{s.detail}</span>}</span>{done ? <Check className="size-5 text-good" aria-hidden="true" /> : <LoaderCircle className="size-5 animate-spin text-soft" aria-hidden="true" />}</motion.li>; })}</ul>
        {at >= total && <div className="mt-5 rounded-2xl rounded-bl-md bg-ink/8 p-5"><p aria-hidden="true">{words.slice(0, typed).join(' ')}{!finished && <span className="ml-1 inline-block h-[1.05em] w-[.5em] translate-y-[.18em] bg-sky" />}</p><p className="sr-only" role="status">{finished ? c.answer : ''}</p>
          <AnimatePresence>{finished && <motion.div initial={calm ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}><ul className="mt-4 flex flex-wrap gap-2">{c.sources.map(x => <li key={x} className="flex items-center gap-2 rounded-xl border border-line px-3 py-1.5 text-[.93rem] text-soft"><FileText className="size-4" aria-hidden="true" />{x}</li>)}</ul>{c.approve && <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">{ok ? <p role="status" className="flex min-h-12 items-center gap-2 text-good"><Check aria-hidden="true" />Done, because you approved it</p> : <><p className="text-soft">Waiting for a person</p><Button size="md" type="button" onClick={() => setOk(true)}>{c.approve}</Button></>}</div>}</motion.div>}</AnimatePresence></div>}
      </div></div></section>
  );
}
