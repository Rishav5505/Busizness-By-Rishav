'use client';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Cubes } from '@/components/Cubes';
import { Rise } from '@/components/fx';
import { Scene } from '@/components/three/Scene';
import { Button } from '@/components/ui/button';
import { PLANS, STAGES } from '@/content/planner';
import { cn } from '@/lib/cn';

/** Pick a type and its parts. The 3D model grows with every part, and the finished plan goes into the contact form. */
export function Planner() {
  const [k, setK] = useState(0), [parts, setParts] = useState<string[]>([]), [stage, setStage] = useState<string>(STAGES[0]), p = PLANS[k];
  const flip = (x: string) => setParts(v => v.includes(x) ? v.filter(y => y !== x) : [...v, x]), all = [...p.base, ...parts];
  const text = `I would like: ${p.name}.\nParts: ${all.join(', ')}.\nWhere we are: ${stage}.\n\nMore about it: `, chip = 'inline-flex min-h-12 items-center gap-2 rounded-xl border px-5 transition-colors duration-300';
  return (
    <section className="relative overflow-x-clip" id="planner"><Cubes set="b" /><div className="wrap sec relative"><div className="split mb-12"><Rise text="Plan your project in *one* *minute*" className="h-lg max-w-[12ch]" /><p className="lead">Tap what you need. The model grows with each part, and your plan goes straight into our form.</p></div>
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="grid content-start gap-9 rounded-3xl bg-coal p-6 sm:p-10">
          <fieldset><legend className="mb-4 text-soft">What do you want to build?</legend><div className="flex flex-wrap gap-2.5">{PLANS.map((x, i) => <button key={x.id} type="button" aria-pressed={i === k} onClick={() => { setK(i); setParts([]); }} className={cn(chip, i === k ? 'border-ink bg-ink text-night' : 'border-line hover:bg-ink/10')}>{x.name}</button>)}</div></fieldset>
          <fieldset><legend className="mb-4 text-soft">What should it have?</legend><div className="flex flex-wrap gap-2.5">{p.parts.map(x => { const on = parts.includes(x); return <button key={x} type="button" aria-pressed={on} onClick={() => flip(x)} className={cn(chip, on ? 'border-blue bg-blue text-white' : 'border-line hover:bg-ink/10')}>{on ? <Check className="size-4.5" aria-hidden="true" /> : <Plus className="size-4.5 text-soft" aria-hidden="true" />}{x}</button>; })}</div></fieldset>
          <fieldset><legend className="mb-4 text-soft">Where are you now?</legend><div className="flex flex-wrap gap-2.5">{STAGES.map(x => <button key={x} type="button" aria-pressed={x === stage} onClick={() => setStage(x)} className={cn(chip, x === stage ? 'border-ink bg-ink text-night' : 'border-line hover:bg-ink/10')}>{x}</button>)}</div></fieldset>
        </div>
        <div className="relative flex flex-col overflow-hidden rounded-3xl border border-line"><div className="absolute inset-0 bg-[radial-gradient(80%_50%_at_50%_24%,var(--g1),transparent)]" />
          <Scene shape={p.shape} fill={.42 + .58 * parts.length / p.parts.length} className="h-[300px] lg:h-[340px]" />
          <div className="relative flex grow flex-col p-6 pt-0 sm:p-8 sm:pt-0"><h3 className="h-md">Your {p.name.toLowerCase()}</h3><ul className="mt-4 mb-7 flex flex-wrap gap-x-4 gap-y-1.5 text-soft" aria-live="polite"><AnimatePresence initial={false}>{all.map(x => <motion.li key={x} layout initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .8 }} transition={{ duration: .25 }} className="flex items-center gap-1.5"><Check className="size-4 text-sky" aria-hidden="true" />{x}</motion.li>)}</AnimatePresence></ul>
            <Button asChild className="mt-auto w-full"><Link href={`/contact?need=${encodeURIComponent(p.need)}&plan=${encodeURIComponent(text)}#project`}>Send this plan<ArrowRight aria-hidden="true" /></Link></Button></div></div>
      </div></div></section>
  );
}
