'use client';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Scene } from '@/components/three/Scene';
import type { Tone } from '@/content/look';
import type { ShapeName } from '@/components/three/shapes';
import { cn } from '@/lib/cn';

export type ShapeItem = { href: string; title: string; line: string; shape: ShapeName; tone?: Tone };
/** Point at a row and the blocks rearrange into it. On touch screens the row nearest the middle is the active one. */
export function ShapeList({ items, flip }: { items: ShapeItem[]; flip?: boolean }) {
  const [on, setOn] = useState(0), list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: '-58% 0px -36% 0px' });
    list.current!.querySelectorAll('li').forEach(l => io.observe(l)); return () => io.disconnect();
  }, []);
  return (
    <div data-light={items[on].tone} className={cn('tone grid gap-x-[6vw]', flip ? 'lg:grid-cols-[1fr_1.15fr]' : 'lg:grid-cols-[1.15fr_1fr]')}>
      <div className={cn('sticky top-20 z-[1] h-[44svh] self-start bg-night lg:top-[14svh] lg:h-[72svh] lg:bg-transparent', !flip && 'lg:order-2')}><div className="absolute inset-0 bg-[radial-gradient(closest-side,var(--halo,var(--g1)),transparent)] opacity-60" /><Scene shape={items[on].shape} poster={items[0].shape} className="absolute inset-0" /></div>
      <ul ref={list} className="lg:self-center">{items.map((s, i) => <li key={s.href} data-i={i} data-flip className="border-t border-line last:border-b"><Link href={s.href} onPointerEnter={e => e.pointerType !== 'touch' && setOn(i)} onFocus={() => setOn(i)} className={cn('group flex items-start justify-between gap-5 py-7 transition-colors duration-300 lg:py-8', on === i ? 'text-ink' : 'text-soft')}><span><span className={cn('h-md block transition-transform duration-500 ease-glide', on === i && 'lg:translate-x-3')}>{s.title}</span><span className={cn('mt-2 block text-soft transition-transform duration-500 ease-glide', on === i && 'lg:translate-x-3')}>{s.line}</span></span><ArrowUpRight aria-hidden="true" className={cn('mt-1 size-7 shrink-0 transition-transform duration-500 ease-glide', on === i ? 'text-sky' : 'lg:-translate-x-3 lg:translate-y-3 lg:opacity-0')} /></Link></li>)}</ul>
    </div>
  );
}
