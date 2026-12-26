'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Stage } from '@/three/stage';

/* name in the 3D file, name for people, swatch, wall colour */
const FABRICS = [['Navy', 'Navy', '#2c4a94', '#9db4dd'], ['Champagne', 'Champagne', '#d8c3a0', '#7d8f7a'], ['Gray', 'Grey', '#8b8d92', '#f0c24b'], ['Black', 'Black', '#26262b', '#e58a72'], ['Pale Pink', 'Pink', '#f0dcd8', '#7c2b46']] as const;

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
    <section className="turn" ref={box} style={{ '--room': FABRICS[on][3] } as React.CSSProperties} aria-label="3D product view">
      <h2 aria-hidden="true">Turn it around</h2><h2 className="vh">Products your customers can turn around</h2>
      <div className={live ? 'plinth live' : 'plinth'}><img src="/models/sofa.webp" alt="Curved velvet sofa" loading="lazy" /><canvas ref={cv} tabIndex={0} role="img" aria-label="3D sofa. Drag, or use the left and right arrow keys, to turn it." /></div>
      <div className="wrap ctl"><p className="lead">Drag the sofa. Change its fabric. Your products can stand on your website like this too.</p>
        <div className="sws" role="group" aria-label="Fabric colour">{FABRICS.map((f, i) => <button key={f[0]} type="button" style={{ '--c': f[2] } as React.CSSProperties} aria-label={f[1]} aria-pressed={on === i} onClick={() => pick(i)} />)}</div>
        <Link className="btn" href="/work/furniture">Open the 3D shop</Link></div>
    </section>
  );
}
