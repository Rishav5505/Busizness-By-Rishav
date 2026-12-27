'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import type { Stage } from '@/three/stage';
import { Button } from './ui/button';
import { Mix } from '@/components/Mix';

/* name in the 3D file, name for people, swatch */
const FABRICS = [['Navy', 'Navy', '#2c4a94'], ['Champagne', 'Champagne', '#d8c3a0'], ['Gray', 'Grey', '#8b8d92'], ['Black', 'Black', '#26262b'], ['Pale Pink', 'Pink', '#f0dcd8']] as const;

/** A real 3D sofa: scrolling turns it, dragging spins it, swatches change the fabric. */
export function Turntable() {
  const [on, setOn] = useState(0), [live, setLive] = useState(false);
  const box = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), want = useRef(0);
  useEffect(() => {
    let gone = false; const el = box.current!;
    const turn = () => { const r = el.getBoundingClientRect(), t = 1 - (r.top + r.height / 2) / innerHeight; stage.current?.pose({ turn: -1.5 + Math.max(-.6, Math.min(1.6, t)) * 2.3, tilt: .2, zoom: innerWidth < 760 ? 1.12 : 1.02 }); };
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const { createStage } = await import('@/three/stage'); if (gone) return;
      const s = stage.current = createStage(cv.current!, { shadow: .8 }); if (!s) return;
      try { await s.load('/models/sofa.glb', FABRICS[want.current][0]); } catch { s.destroy(); stage.current = null; return; }
      if (!gone) { setLive(true); turn(); }
    }, { rootMargin: '700px 0px' });
    io.observe(el); addEventListener('scroll', turn, { passive: true });
    return () => { gone = true; io.disconnect(); removeEventListener('scroll', turn); stage.current?.destroy(); stage.current = null; };
  }, []);
  const pick = (i: number) => { setOn(i); want.current = i; stage.current?.variant(FABRICS[i][0]); };
  return (
    <section ref={box} className="turn relative overflow-hidden transition-colors duration-700" style={{ backgroundColor: `color-mix(in oklab, ${FABRICS[on][2]} 42%, #07080b)` }} aria-label="3D product view"><div className="absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_45%,#ffffff2e,transparent_75%),linear-gradient(#07080b,transparent_22%,transparent_78%,#07080b)]" />
      <div className="wrap relative py-24"><h3 className="h-lg mx-auto max-w-[14ch] text-center"><Mix>Let customers turn the product</Mix></h3>
        <div className={live ? 'plinth live' : 'plinth'}><img src="/models/sofa.webp" alt="Curved velvet sofa" loading="lazy" /><canvas ref={cv} tabIndex={0} role="img" aria-label="3D sofa. Drag, or use the left and right arrow keys, to turn it." /></div>
        <div className="glass mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-5 rounded-3xl p-5 sm:pl-8"><p className="max-w-[36ch]">Drag the sofa and change its fabric. This is a real 3D model, not a video.</p><div className="flex gap-2.5" role="group" aria-label="Fabric colour">{FABRICS.map((x, i) => <button key={x[0]} type="button" aria-label={x[1]} aria-pressed={on === i} onClick={() => pick(i)} className={cn('size-12 rounded-xl border-4 border-[#12151d] ring-1 ring-white/40', on === i && 'ring-2 ring-white')} style={{ background: x[2] }} />)}</div><Button asChild size="md"><Link href="/work/furniture">Open the 3D shop</Link></Button></div></div>
    </section>
  );
}
