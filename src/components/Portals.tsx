'use client';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { INSIDE } from '@/content/inside';
import type { Laptop } from '@/three/laptop';
import { Rise } from './fx';
import { tier } from './three/Scene';

const OPEN = .24;
/** A project on a 3D laptop. Scrolling opens it and goes through its screens. Without WebGL the laptop is built with CSS. For visitors who asked for less movement, a still screen and the buttons do the same job. */
export function Portals({ slug }: { slug: string }) {
  const { title, text, items } = INSIDE[slug], n = items.length;
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), room = useRef<HTMLDivElement>(null), top = useRef<Laptop | null>(null), [on, setOn] = useState(0), [live, setLive] = useState(false), [ready, setReady] = useState(false), [open, setOpen] = useState(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current!; let gone = false; setLive(true);
    const f = () => { const b = el.getBoundingClientRect(), lead = innerHeight * .45, p = Math.min(1, Math.max(0, (lead - b.top) / (b.height - innerHeight + lead))), i = Math.min(n - 1, Math.max(0, Math.floor((p - OPEN) / (1 - OPEN) * n))); top.current?.scroll(p); top.current?.show(i); setOn(i); setOpen(p > .2); };
    const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); const plain = () => import('@/three/plain').then(({ createPlainLaptop }) => { if (gone) return; top.current = createPlainLaptop(room.current!, items, () => setReady(true)); f(); }), t = tier(); (t === 'off' ? plain() : import('@/three/laptop').then(({ createLaptop }) => { if (gone) return; top.current = createLaptop(cv.current!, items, t !== 'high', () => setReady(true)); if (!top.current) return plain(); f(); })).catch(() => setLive(false)); }, { rootMargin: '900px 0px' }); near.observe(el);
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); return () => { gone = true; near.disconnect(); removeEventListener('scroll', f); removeEventListener('resize', f); top.current?.destroy(); top.current = null; };
  }, [items, n]);
  /* In 3D a button moves the page to its part of the scroll, so the two never disagree */
  const pick = (i: number) => { if (!live) return setOn(i); const el = root.current!, lead = innerHeight * .45, p = OPEN + (i + .5) / n * (1 - OPEN); scrollTo({ top: el.getBoundingClientRect().top + scrollY - lead + p * (el.offsetHeight - innerHeight + lead), behavior: 'instant' }); };
  return (
    <section ref={root} style={{ '--n': n } as React.CSSProperties} className={cn('portal relative', live && 'portal-live')}><div className="portal-stage overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(58%_52%_at_50%_54%,var(--g1),transparent_76%)] opacity-60" />
      {live && <div ref={room} aria-hidden="true" className="pointer-events-none absolute inset-0" />}
      {live && <canvas ref={cv} role="img" aria-label={`A laptop that shows this screen: ${items[on].name}`} className={cn('pointer-events-none absolute inset-0 size-full transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')} />}
      <div className="portal-in wrap"><div className={cn('portal-head text-center transition-[opacity,translate] duration-600 ease-glide', open && 'portal-away')}><Rise text={title} className="h-lg mx-auto max-w-[17ch]" /><p className="lead mx-auto mt-5">{text}</p></div>
        {!live && <div className="mx-auto my-12 max-w-[1080px] overflow-hidden rounded-2xl border border-line shadow-[0_40px_120px_-30px_#ff6a1a80]"><img src={items[on].image} alt={`${items[on].name} screen`} width={1600} height={1000} loading="lazy" className="w-full" /></div>}
        <div className="portal-foot grid justify-items-center gap-4 text-center"><div className="glass flex w-full rounded-2xl p-1.5 sm:w-fit" role="group" aria-label="Choose a screen">{items.map((x, i) => <button key={x.name} type="button" aria-pressed={on === i} onClick={() => pick(i)} className={cn('relative min-h-12 grow rounded-xl px-2 text-[.98rem] font-[620] sm:px-8', on === i ? 'text-white' : 'text-ink hover:text-sky')}>{on === i && <motion.span layoutId="role" className={cn('absolute inset-0 rounded-xl', slug === 'oasis' ? 'bg-[#b8480c]' : 'bg-blue')} transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}<span className="relative">{x.name}</span></button>)}</div>
          <p className="max-w-[62ch] text-[1.08rem] text-ink/90 max-sm:min-h-[5em]" aria-live="polite">{items[on].line}</p><p className="text-[.92rem] text-soft max-sm:max-w-[27ch]">Real screens from the software, filled with sample names and numbers.</p></div>
      </div></div></section>
  );
}
