'use client';
import { ArrowRight, Check as Tick, LoaderCircle, Printer, X } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { runCheck, type CheckState } from '@/app/check-action';
import { cn } from '@/lib/cn';
import { Scene } from './three/Scene';
import { Button } from './ui/button';

const GROUPS = [['Search', 'Can people find it?'], ['Phones', 'Does it work on a phone?'], ['Speed', 'Is it quick?'], ['Trust', 'Is it safe?']] as const;
/** Checks the first page of any public website and explains the result in plain words */
export function Checkup({ start = '' }: { start?: string }) {
  const [s, act, busy] = useActionState(runCheck, {} as CheckState), [shown, setShown] = useState(0), box = useRef<HTMLDivElement>(null), good = s.checks?.filter(c => c.ok).length ?? 0, all = s.checks?.length ?? 0;
  useEffect(() => { if (!s.checks) return; setShown(0); box.current?.focus({ preventScroll: true }); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(99); const t = setInterval(() => setShown(n => n + 1), 90); return () => clearInterval(t); }, [s]);
  const bad = s.checks?.filter(c => !c.ok) ?? [], host = s.url && s.checks ? new URL(s.url).host : '', plan = `Please look at my website: ${s.url}\n\nThe website check found:\n${bad.map(c => `- ${c.title}: ${c.text}`).join('\n')}\n`;
  return (
    <div>
      <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
        <form action={act} className="print:hidden"><label htmlFor="url" className="mb-3 block text-soft">The address of your website</label>
          <div className="glass flex max-w-2xl flex-wrap items-center gap-2 rounded-2xl p-2 focus-within:border-sky"><input id="url" name="url" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="yourshop.com" key={s.url ?? start} defaultValue={s.url ?? start} aria-invalid={Boolean(s.error)} aria-describedby="url-e" className="min-h-13 min-w-0 flex-[1_1_220px] bg-transparent px-4 text-[1.2rem] outline-none placeholder:text-soft" /><Button disabled={busy} className="grow sm:grow-0">{busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}{busy ? 'Checking' : 'Check it'}{!busy && <ArrowRight aria-hidden="true" />}</Button></div>
          <p id="url-e" className="err mt-3 min-h-7" role="alert">{!busy && s.error}</p><p className="max-w-[52ch] text-soft">Free, no email needed. We read the page once, the way a search engine does, and keep nothing.</p></form>
        <Scene shape={s.checks && !busy ? (good / all > .85 ? 'check' : 'screen') : 'lens'} poster="lens" fill={s.checks && !busy ? .35 + .65 * good / all : 1} className="h-[56vw] max-h-[420px] lg:h-[400px] print:hidden" />
      </div>
      {s.checks && !busy && <div ref={box} tabIndex={-1} className="report mt-10 outline-none"><div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-10"><div><p className="text-soft">{host}</p><h2 className="h-lg mt-2" role="status">{good} of {all} checks passed</h2></div><Button type="button" variant="line" size="md" className="print:hidden" onClick={() => print()}><Printer aria-hidden="true" />Print or save as PDF</Button></div>
        <div className="mt-10 grid gap-x-[5vw] gap-y-12 md:grid-cols-2">{GROUPS.map(([g, q]) => <section key={g}><h3 className="h-md mb-3">{q}</h3><ul>{s.checks!.map((c, i) => c.group === g && <li key={c.title} className={cn('grid grid-cols-[34px_1fr] gap-4 border-t border-line py-4 transition-all duration-500 ease-glide print:translate-y-0 print:opacity-100', shown <= i && 'translate-y-4 opacity-0')}><span className={cn('grid size-8 place-items-center rounded-lg', c.ok ? 'bg-good text-night' : 'bg-bad text-night')}>{c.ok ? <Tick className="size-5" aria-label="Passed" /> : <X className="size-5" aria-label="Needs work" />}</span><div><p className="font-[620]">{c.title}</p><p className="text-soft [overflow-wrap:anywhere]">{c.text}</p></div></li>)}</ul></section>)}</div>
        <p className="mt-10 max-w-[70ch] text-soft">This is a quick look at one page. It cannot see what scripts add after loading, how the page looks, or what your customers think. A full review needs a person.</p>
        <div className="mt-8 flex flex-wrap gap-3 print:hidden"><Button asChild><Link href={`/contact?plan=${encodeURIComponent(plan.slice(0, 1400))}#project`}>{bad.length ? 'Ask us to fix this' : 'Talk about what is next'}<ArrowRight aria-hidden="true" /></Link></Button></div></div>}
    </div>
  );
}
