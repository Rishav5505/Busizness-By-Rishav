'use client';
import { ArrowRight, Phone } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Magnetic, Rise } from '@/components/fx';
import { LightSwitch } from '@/components/LightSwitch';
import { Scene } from '@/components/three/Scene';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { Mix } from '@/components/Mix';

const SHAPES = ['core', 'cloud', 'screen'] as const;
const LATER = [['First, we *break* the problem down', 'We talk to the people who do the work and find the parts that waste their time.'], ['Then we *build* it, piece by piece', 'You see a working version every week. At the end, the code and the accounts are yours.']];

/** Opening scene. Scrolling breaks a block apart and rebuilds it as a working screen. */
export function Story() {
  const root = useRef<HTMLElement>(null), progress = useRef(0), [beat, setBeat] = useState(0);
  useEffect(() => {
    const f = () => { const el = root.current!, p = Math.min(Math.max(scrollY / Math.max(1, el.offsetHeight - innerHeight), 0), 1); progress.current = p; setBeat(p < .2 ? 0 : p < .62 ? 1 : 2); };
    f(); const ro = new ResizeObserver(f); ro.observe(root.current!); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); return () => { ro.disconnect(); removeEventListener('scroll', f); removeEventListener('resize', f); };
  }, []);
  return (
    <section ref={root} className="story relative" aria-label="Introduction">
      <div className="sticky top-0 h-svh min-h-[600px] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(46%_64%_at_71%_46%,var(--g1)_0%,transparent_70%),radial-gradient(40%_40%_at_90%_80%,var(--g3)_0%,transparent_75%)] opacity-70 max-lg:bg-[radial-gradient(80%_46%_at_50%_34%,var(--g1)_0%,transparent_75%)]" />
        <Scene shape={SHAPES[beat]} poster="core" progress={progress} offset={beat ? [1.45, .28] : [1.62, .06]} dust className="absolute inset-0 max-lg:top-[7%] max-lg:bottom-[54%] [&>img]:lg:translate-x-[21%]" />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(#07080b00,#07080bd9_75%,#07080b)] lg:h-1/4 lg:bg-[linear-gradient(#07080b00,#07080b)]" />
        <LightSwitch className="absolute top-24 right-3 z-10 max-lg:hidden lg:top-1/2 lg:right-4 lg:-translate-y-1/2 lg:flex-col" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[max(5svh,28px)]">
          <div className={cn('beat', beat === 0 && 'beat-on')} inert={beat !== 0}>
            <Rise as="h1" text="We turn ideas into software" now className="h-xl hero-title" />
            <div className="mt-5 flex flex-wrap items-end justify-between gap-x-12 gap-y-7 lg:mt-8 lg:block"><div className="lg:mb-8"><p className="lead max-w-[38ch] text-ink/85">AI assistants, business systems, websites and 3D. One team plans it, designs it and builds it.</p></div><div className="flex gap-3 max-sm:w-full max-sm:[&_a]:px-4 max-sm:[&_a]:text-[.88rem] max-sm:[&_svg]:hidden max-sm:[&>*]:shrink-0 sm:flex-wrap"><Magnetic><Button asChild><Link href="/contact">Start a project<ArrowRight aria-hidden="true" /></Link></Button></Magnetic><Magnetic><Button asChild variant="line"><Link href="#shruti"><Phone aria-hidden="true" />Call Shruti</Link></Button></Magnetic></div></div>
          </div>
          {LATER.map(([t, d], i) => <div key={t} className={cn('beat beat-later', beat === i + 1 && 'beat-on')}><h2 className="h-lg max-w-[14ch]"><Mix>{t}</Mix></h2><p className="lead mt-5 text-ink/85">{d}</p></div>)}
        </div>
      </div>
    </section>
  );
}
