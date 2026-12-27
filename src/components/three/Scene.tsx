'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState, type RefObject } from 'react';
import type { AnyShape, ShapeName } from './shapes';

const Blocks = dynamic(() => import('./Blocks'), { ssr: false });
type Tier = 'off' | 'lite' | 'low' | 'high';

/** If 3D fails to start for any reason, the still picture stays and the page carries on */
class Safe extends Component<{ children: React.ReactNode; onFail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

let known: Tier | null = null; // shared by every scene, so one slow scene teaches the rest
/** Decides once what this device can handle. Add ?3d=on to the address to force the full version. */
const forced = () => new URLSearchParams(location.search).get('3d') === 'on';
export function tier(): Tier {
  if (forced()) return 'high'; if (known) return known;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const memory = nav.deviceMemory ?? 8, cores = nav.hardwareConcurrency ?? 8; if (memory <= 1) return 'off';
  try { const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return known = 'off'; gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { return known = 'off'; }
  if (nav.connection?.saveData) return known = 'lite';
  if (innerWidth < 760) return known = !/iPhone/.test(nav.userAgent) && (memory <= 3 || cores <= 4) ? 'lite' : 'low';
  return known = memory <= 4 || cores <= 4 ? 'low' : 'high';
}

/** A still picture first. The 3D scene loads when it is near, fades in, and pauses when it is out of sight. */
export function Scene({ shape, count, snap, fallback, progress, offset, dust, fill, className = '', poster }: { fill?: number; shape: AnyShape; count?: number; snap?: RefObject<(() => string) | null>; /** shown instead of the picture on devices without 3D */ fallback?: React.ReactNode; progress?: RefObject<number>; offset?: [number, number]; dust?: boolean; className?: string; poster?: ShapeName }) {
  const box = useRef<HTMLDivElement>(null), [t, setT] = useState<Tier>('off'), [live, setLive] = useState(false), [near, setNear] = useState(false), [ready, setReady] = useState(false), [calm, setCalm] = useState(false), flat = near && t === 'off' && fallback;
  useEffect(() => {
    const el = box.current!; let seen = false;
    const sync = () => setLive(seen && !document.hidden);
    /* Mount when the scene is close, and unmount when it is far away, so a long page never holds more than a few scenes */
    const load = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { setNear(false); setReady(false); return; } const start = () => { setT(tier()); setCalm(matchMedia('(prefers-reduced-motion: reduce)').matches); setNear(true); }; if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1200 }); else setTimeout(start, 200); }, { rootMargin: '500px 0px' });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    load.observe(el); view.observe(el); document.addEventListener('visibilitychange', sync);
    return () => { load.disconnect(); view.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);
  return (
    <div ref={box} className={`scene ${ready ? 'scene-on' : ''} ${className}`} aria-hidden="true">
      {flat ? flat : <img src={`/3d/${poster ?? (shape.startsWith('word:') ? 'hello' : shape)}.webp`} alt="" width={1200} height={900} loading={dust ? 'eager' : 'lazy'} fetchPriority={dust ? 'high' : 'auto'} />}
      {near && t !== 'off' && <Safe key={t} onFail={() => { known = 'off'; setT('off'); setReady(false); }}><Blocks shape={shape} count={count} snap={snap} progress={progress} offset={offset} dust={dust} fill={fill} low={t !== 'high'} lite={t === 'lite'} calm={calm} live={live} onReady={() => setReady(true)} onSlow={() => { if (forced()) return; known = t === 'high' ? 'low' : t === 'low' ? 'lite' : 'off'; setT(known); if (known === 'off') setReady(false); }} /></Safe>}
    </div>
  );
}
