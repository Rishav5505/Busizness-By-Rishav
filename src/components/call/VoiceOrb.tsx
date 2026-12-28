'use client';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { Mood, Orb } from '@/three/orb';
import { tier } from '../three/Scene';

/** The 3D voice of the assistant. A still picture stands in until it is ready, and on devices without 3D. */
export function VoiceOrb({ mood, className }: { mood: Mood; className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null), orb = useRef<Orb | null>(null), now = useRef(mood), [on, setOn] = useState(false), [again, setAgain] = useState(0);
  useEffect(() => { now.current = mood; orb.current?.mood(mood); }, [mood]);
  useEffect(() => {
    if (tier() === 'off') return; let gone = false; const el = cv.current!, lost = () => setTimeout(() => { if (!gone && el.getContext('webgl2')?.isContextLost()) { setOn(false); setAgain(n => n < 4 ? n + 1 : n); } }, 900); el.addEventListener('webglcontextlost', lost);
    const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); import('@/three/orb').then(({ createOrb }) => { if (gone) return; orb.current = createOrb(el, tier() !== 'high', () => {}); orb.current?.mood(now.current); if (orb.current) setOn(true); }).catch(() => {}); }, { rootMargin: '300px' }); near.observe(el);
    return () => { gone = true; near.disconnect(); orb.current?.destroy(); orb.current = null; };
  }, [again]);
  return <div className={cn('orb', `orb-${mood}`, className)} aria-hidden="true"><i /><i /><i /><img src="/3d/orb.webp" alt="" width={900} height={1000} className={cn(on && 'opacity-0')} /><canvas key={again} ref={cv} /></div>;
}
