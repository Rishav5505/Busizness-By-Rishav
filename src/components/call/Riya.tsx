'use client';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { Mood, Riya as Figure } from '@/three/riya';
import { tier } from '../three/Scene';

/** The 3D assistant. A still picture stands in until she is ready, and on devices without 3D. */
export function Riya({ mood, className }: { mood: Mood; className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null), her = useRef<Figure | null>(null), now = useRef(mood), [on, setOn] = useState(false);
  useEffect(() => { now.current = mood; her.current?.mood(mood); }, [mood]);
  useEffect(() => {
    if (tier() === 'off') return; let gone = false; const el = cv.current!;
    const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); import('@/three/riya').then(({ createRiya }) => { if (gone) return; her.current = createRiya(el, tier() === 'low', () => {}); her.current?.mood(now.current); if (her.current) setOn(true); }).catch(() => {}); }, { rootMargin: '300px' }); near.observe(el);
    return () => { gone = true; near.disconnect(); her.current?.destroy(); her.current = null; };
  }, []);
  return <div className={cn('riya', `riya-${mood}`, className)} aria-hidden="true"><i /><i /><i /><img src="/3d/riya.webp" alt="" width={900} height={1000} className={cn(on && 'opacity-0')} /><canvas ref={cv} /></div>;
}
