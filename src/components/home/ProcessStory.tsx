'use client';
import { useEffect, useRef, useState } from 'react';
import { Rise } from '@/components/fx';
import { Scene } from '@/components/three/Scene';
import { PROCESS, STEP_TONES } from '@/content/site';
import { cn } from '@/lib/cn';

const SHAPES = ['lens', 'screen', 'tower', 'rocket'] as const;
/** The four steps of a project. The blocks rebuild themselves for the step you are reading. */
export function ProcessStory() {
  const [on, setOn] = useState(0), list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    /* The current step is the last one whose top has passed the reading line, so a fast scroll can never skip it */
    const items = [...list.current!.children], f = () => { const line = innerHeight * (innerWidth < 1024 ? .7 : .5); let k = 0; items.forEach((e, i) => { if (e.getBoundingClientRect().top < line) k = i; }); setOn(k); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  return (
    <section data-light={STEP_TONES[on]} className="tone wrap pt-[clamp(80px,10.5vw,160px)]"><Rise text="How your *project* runs" className="h-lg max-w-[12ch]" />
      <div className="grid gap-x-[6vw] lg:grid-cols-2">
        <div className="sticky top-16 z-[1] h-[46svh] self-start bg-night lg:order-2 lg:top-0 lg:h-svh lg:bg-transparent"><div className="absolute inset-0 bg-[radial-gradient(closest-side,var(--g1),transparent)] opacity-60" /><Scene shape={SHAPES[on]} poster="lens" className="absolute inset-0 lg:inset-y-[8svh]" />
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2 lg:bottom-[9svh]" aria-hidden="true">{PROCESS.map(([t], i) => <span key={t} className={cn('h-1 rounded-full transition-all duration-500', i === on ? 'w-10 bg-sky' : 'w-4 bg-ink/25')} />)}</div></div>
        <ol ref={list}>{PROCESS.map(([t, d], i) => <li key={t} className={cn('flex min-h-[46svh] flex-col justify-start pt-8 transition-opacity duration-500 lg:min-h-[64svh] lg:justify-center lg:pt-0', on !== i && 'lg:opacity-45')}><span className="mb-5 grid size-12 place-items-center rounded-full border border-sky text-[1.1rem] text-sky">{i + 1}</span><h3 className="h-lg mb-4 text-[clamp(1.8rem,3.4vw,3.2rem)]">{t}</h3><p className="lead">{d}</p></li>)}</ol>
      </div></section>
  );
}
