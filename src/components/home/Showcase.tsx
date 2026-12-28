'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Ring } from '@/three/ring';

export type ShowItem = { slug: string; title: string; kind: string; color: string; image: string };
/** A 3D ring of real websites. The light takes the colour of the one in front. */
export function Showcase({ items }: { items: ShowItem[] }) {
  const [at, setAt] = useState(0), [ready, setReady] = useState(false), [plain, setPlain] = useState(false), [turn, setTurn] = useState(0), root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), ring = useRef<Ring | null>(null), p = items[at];
  useEffect(() => {
    let gone = false; const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); import('@/three/ring').then(({ createRing }) => { if (gone) return; ring.current = createRing(cv.current!, items, setAt, () => setReady(true)); if (!ring.current) setPlain(true); }).catch(() => setPlain(true)); }, { rootMargin: '600px 0px' });
    near.observe(root.current!); return () => { gone = true; near.disconnect(); ring.current?.destroy(); ring.current = null; };
  }, [items]);
  /* Without WebGL the ring is built from pictures and turns by itself */
  useEffect(() => { if (!plain || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setTimeout(() => { setTurn(turn + 1); setAt((at + 1) % items.length); }, 3400); return () => clearTimeout(t); }, [plain, turn, at, items.length]);
  const step = (d: number) => { const i = (at + d + items.length) % items.length; setAt(i); setTurn(turn + d); ring.current?.go(i); }, round = 'grid size-12 shrink-0 place-items-center rounded-xl bg-ink/12 transition-colors hover:bg-ink/25';
  return (
    <div ref={root} className={ready ? 'stage on' : plain ? 'stage plain' : 'stage'} style={{ '--glow': p.color } as React.CSSProperties}>
      <img src={items[0].image} alt="" width={1920} height={1200} loading="lazy" /><canvas ref={cv} role="img" aria-label="Websites we built, turning in a ring. Drag to turn it, or use the buttons below." />
      {plain && <div className="plain-ring" aria-hidden="true"><div style={{ transform: `translateZ(calc(var(--far) * -1)) rotateY(${-turn * 360 / items.length}deg)` }}>{items.map((x, i) => <img key={x.slug} src={x.image} alt="" width={1920} height={1200} loading="lazy" style={{ transform: `rotateY(${i * 360 / items.length}deg) translateZ(var(--far))` }} />)}</div></div>}
      <div className="glass absolute inset-x-0 bottom-8 z-10 mx-auto flex w-fit items-center gap-2 rounded-xl p-2"><button type="button" className={round} aria-label="Previous project" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" /></button><Link href={`/work/${p.slug}`} className="group min-w-44 px-3 text-center leading-tight"><strong className="block font-[560] underline-offset-4 group-hover:underline">{p.title}</strong><span className="text-[.95rem] text-soft">{p.kind}</span></Link><button type="button" className={round} aria-label="Next project" onClick={() => step(1)}><ChevronRight aria-hidden="true" /></button></div>
    </div>
  );
}
