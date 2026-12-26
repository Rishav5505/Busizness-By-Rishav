'use client';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Scene } from '@/components/three/Scene';
import { SERVICES } from '@/content/site';
import { cn } from '@/lib/cn';

/** Point at a service and the blocks rearrange into it. On touch screens the row nearest the middle is the active one. */
export function ServiceField() {
  const [on, setOn] = useState(0), list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: '-58% 0px -36% 0px' });
    list.current!.querySelectorAll('li').forEach(l => io.observe(l)); return () => io.disconnect();
  }, []);
  return (
    <div className="grid gap-x-[6vw] lg:grid-cols-[1.15fr_1fr]">
      <div className="sticky top-20 z-[1] h-[44svh] self-start bg-night lg:order-2 lg:top-[14svh] lg:h-[72svh] lg:bg-transparent"><div className="absolute inset-0 bg-[radial-gradient(closest-side,#18266d,transparent)] opacity-60" /><Scene shape={SERVICES[on].shape} poster="network" className="absolute inset-0" /></div>
      <ul ref={list} className="lg:self-center">{SERVICES.map((s, i) => <li key={s.id} data-i={i} className="border-t border-line last:border-b"><Link href={`/services#${s.id}`} onPointerEnter={e => e.pointerType !== 'touch' && setOn(i)} onFocus={() => setOn(i)} className={cn('group flex items-start justify-between gap-5 py-7 transition-colors duration-300 lg:py-8', on === i ? 'text-ink' : 'text-[#8d93a3]')}><span><span className="h-md block font-[520]">{s.title}</span><span className={cn('mt-2 block transition-colors', on === i ? 'text-soft' : 'text-[#8d93a3]')}>{s.line}</span></span><ArrowUpRight aria-hidden="true" className={cn('mt-1 size-7 shrink-0 transition-transform duration-500 ease-glide', on === i ? 'text-sky' : 'lg:-translate-x-3 lg:translate-y-3 lg:opacity-0')} /></Link></li>)}</ul>
    </div>
  );
}
