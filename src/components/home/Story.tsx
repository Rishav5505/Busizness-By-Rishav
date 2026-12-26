'use client';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Magnetic, Rise } from '@/components/fx';
import { Scene } from '@/components/three/Scene';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const SHAPES = ['core', 'cloud', 'screen'] as const;
const LATER = [['We take the problem apart.', 'Every project starts with the people who have the problem and the work they do by hand today.'], ['Then we build the product that solves it.', 'Designed, coded, tested and launched by the same team, in accounts that you own.']];

/** Opening scene. Scrolling breaks a block apart and rebuilds it as a working screen. */
export function Story() {
  const root = useRef<HTMLElement>(null), progress = useRef(0), [beat, setBeat] = useState(0);
  useEffect(() => {
    const f = () => { const el = root.current!, p = Math.min(Math.max(scrollY / (el.offsetHeight - innerHeight), 0), 1); progress.current = p; setBeat(p < .2 ? 0 : p < .62 ? 1 : 2); };
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); return () => { removeEventListener('scroll', f); removeEventListener('resize', f); };
  }, []);
  return (
    <section ref={root} className="story relative" aria-label="Introduction">
      <div className="sticky top-0 h-svh min-h-[600px] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(50%_60%_at_72%_46%,#1a2a78_0%,transparent_70%),radial-gradient(40%_40%_at_90%_80%,#2c1668_0%,transparent_75%)] opacity-70 max-lg:bg-[radial-gradient(80%_46%_at_50%_34%,#1a2a78_0%,transparent_75%)]" />
        <Scene shape={SHAPES[beat]} poster="core" progress={progress} offset={[1.45, .28]} dust className="absolute inset-0 max-lg:bottom-[30%] [&>img]:lg:left-[34%] [&>img]:lg:w-[66%]" />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(#07080b00,#07080bd9_75%,#07080b)] lg:bg-[linear-gradient(75deg,#07080be0_12%,#07080b00_58%)]" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[max(5svh,28px)]">
          <div className={cn('beat', beat === 0 && 'beat-on')} inert={beat !== 0}>
            <Rise as="h1" text="Ideas, engineered." now className="h-xl max-w-[7ch] lg:max-w-none" />
            <div className="mt-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-7"><p className="lead max-w-[34ch] text-ink/85">AI, custom software and interactive 3D for startups and growing companies.</p><div className="flex flex-wrap gap-3"><Magnetic><Button asChild><Link href="/contact">Start a project<ArrowRight aria-hidden="true" /></Link></Button></Magnetic><Magnetic><Button asChild variant="line"><Link href="/work">See the work</Link></Button></Magnetic></div></div>
          </div>
          {LATER.map(([t, d], i) => <div key={t} className={cn('beat beat-later', beat === i + 1 && 'beat-on')}><h2 className="h-lg max-w-[11ch]">{t}</h2><p className="lead mt-5 text-ink/85">{d}</p></div>)}
        </div>
      </div>
    </section>
  );
}
