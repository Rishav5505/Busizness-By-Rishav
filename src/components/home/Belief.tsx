'use client';
import { useEffect, useRef, useState } from 'react';
import { Mix } from '@/components/Mix';
import { Scene } from '@/components/three/Scene';
import { BELIEFS } from '@/content/site';
import { cn } from '@/lib/cn';

const SHAPES = ['knot', 'wave', 'check', 'gem'] as const;
/** One idea at a time. The blocks take a new shape for each one while you scroll. */
export function Belief() {
  const root = useRef<HTMLElement>(null), [on, setOn] = useState(0);
  useEffect(() => { const f = () => { const el = root.current!, p = -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight); setOn(Math.max(0, Math.min(BELIEFS.length - 1, Math.floor(p * BELIEFS.length)))); }; f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return (
    <section ref={root} className="belief relative" aria-label="How we think">
      <div className="top-0 h-svh min-h-[560px] overflow-hidden [.js_&]:sticky">
        <div className="absolute inset-0 bg-[radial-gradient(50%_52%_at_50%_42%,var(--g1),transparent_74%)]" />
        <Scene shape={SHAPES[on]} poster="knot" dust className="absolute inset-0 bottom-[22svh] [mask-image:linear-gradient(transparent,#000_16%,#000_72%,transparent_98%)]" />
        <div className="wrap absolute inset-x-0 bottom-[9svh] text-center">
          <div className="grid items-end">{BELIEFS.map(([t, d], i) => <div key={t} className={cn('belief-line', on === i && 'belief-on', i < on && 'belief-past')}><p className="big caps text-[clamp(2.1rem,5.2vw,5rem)]"><Mix>{t}</Mix></p><p className="lead mx-auto mt-4">{d}</p></div>)}</div>
          <div className="mt-8 hidden justify-center gap-2 [.js_&]:flex" aria-hidden="true">{BELIEFS.map(([t], i) => <span key={t} className={cn('h-1 transition-all duration-500', i === on ? 'w-10 bg-sky' : 'w-4 bg-ink/25')} />)}</div>
        </div>
      </div>
    </section>
  );
}
