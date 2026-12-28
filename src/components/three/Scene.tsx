'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState, type RefObject } from 'react';
import { lightHome, lightOf, LIGHTS } from '@/content/look';
import type { AnyShape, ShapeName } from './shapes';

const Blocks = dynamic(() => import('./Blocks'), { ssr: false }), Flat = dynamic(() => import('./Flat'), { ssr: false });
type Tier = 'off' | 'lite' | 'low' | 'high';

/** If 3D fails to start for any reason, the still picture stays and the page carries on */
class Safe extends Component<{ children: React.ReactNode; onFail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

let known: Tier | null = null; // shared by every scene, so one slow scene teaches the rest
/** Decides once what this device can handle. Add ?3d=on to the address to force the full version, or ?3d=flat for the one without WebGL. */
const forced = () => new URLSearchParams(location.search).get('3d') === 'on';
export function tier(): Tier {
  if (new URLSearchParams(location.search).get('3d') === 'flat') return 'off'; if (forced()) return 'high'; if (known) return known;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const memory = nav.deviceMemory ?? 8, cores = nav.hardwareConcurrency ?? 8; if (memory <= 1) return 'off';
  try { const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return known = 'off'; gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { return known = 'off'; }
  if (nav.connection?.saveData) return known = 'lite';
  if (innerWidth < 760) return known = !/iPhone/.test(nav.userAgent) && (memory <= 3 || cores <= 4) ? 'lite' : 'low';
  return known = memory <= 4 || cores <= 4 ? 'low' : 'high';
}

/** A still picture first. The 3D scene loads when it is near, fades in, and pauses when it is out of sight. */
export function Scene({ shape, count, snap, progress, offset, dust, fill, className = '', poster }: { fill?: number; shape: AnyShape; count?: number; snap?: RefObject<(() => string) | null>; progress?: RefObject<number>; offset?: [number, number]; dust?: boolean; className?: string; poster?: ShapeName }) {
  const box = useRef<HTMLDivElement>(null), [t, setT] = useState<Tier | null>(null), [live, setLive] = useState(false), [near, setNear] = useState(false), [ready, setReady] = useState(false), [calm, setCalm] = useState(false), [again, setAgain] = useState(0), [light, setLight] = useState<readonly string[]>(LIGHTS[0]);
  /* The scene takes the light of its part of the page, and follows when that changes */
  useEffect(() => { const home = lightHome(box.current!), f = () => setLight(lightOf(home)), mo = new MutationObserver(f); f(); mo.observe(home, { attributes: true, attributeFilter: ['data-light'] }); return () => mo.disconnect(); }, []);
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
      <img src={`/3d/${poster ?? (shape.startsWith('word:') ? 'hello' : shape)}.webp`} alt="" width={1200} height={900} loading={dust ? 'eager' : 'lazy'} fetchPriority={dust ? 'high' : 'auto'} />
      {/* Without WebGL the same blocks are drawn on a plain canvas */}
      {near && t === 'off' && <Flat light={light} shape={shape} count={count} snap={snap} progress={progress} offset={offset} fill={fill} calm={calm} live={live} onReady={() => setReady(true)} />}
      {near && t && t !== 'off' && <Safe key={`${t}${again}`} onFail={() => { known = 'off'; setT('off'); setReady(false); }}><Blocks light={light} shape={shape} count={count} snap={snap} progress={progress} offset={offset} dust={dust} fill={fill} low={t !== 'high'} lite={t === 'lite'} calm={calm} live={live} onReady={() => setReady(true)} onLost={() => { setReady(false); if (again < 4) setAgain(again + 1); }} onSlow={() => { if (forced()) return; known = t === 'high' ? 'low' : t === 'low' ? 'lite' : 'off'; setT(known); if (known === 'off') setReady(false); }} /></Safe>}
    </div>
  );
}
