'use client';
import { useEffect, useState } from 'react';
import { tier } from './three/Scene';

/** Phones can ask websites to stand still. Then this bar lets the visitor switch the movement on for this website. Add ?3d=info to an address to see what the 3D does on a device. */
export function Movement() {
  const [still, setStill] = useState(false), [info, setInfo] = useState<string[]>();
  useEffect(() => {
    const t = setTimeout(() => { let no = false; try { no = localStorage.getItem('motion') === 'off'; } catch { /* private window */ } setStill(!no && matchMedia('(prefers-reduced-motion: reduce)').matches); }, 1200);
    if (new URLSearchParams(location.search).get('3d') !== 'info') return () => clearTimeout(t);
    let n = 0, at = performance.now(), raf = 0, lost = 0, bad = 'none'; const count = () => { n++; raf = requestAnimationFrame(count); }, drop = () => { lost++; }, oops = (e: ErrorEvent) => { bad = e.message.slice(0, 90); }; count();
    addEventListener('webglcontextlost', drop, true); addEventListener('error', oops);
    const gl = document.createElement('canvas').getContext('webgl2'), gpu = gl ? String(gl.getParameter(gl.RENDERER)) : 'no WebGL'; gl?.getExtension('WEBGL_lose_context')?.loseContext();
    const every = setInterval(() => { const now = performance.now(), fps = Math.round(n / (now - at) * 1000); n = 0; at = now; setInfo([`Level: ${tier()}`, `Frames a second: ${fps}`, `Reduce motion: ${document.documentElement.classList.contains('moves') ? 'on, but allowed here' : matchMedia('(prefers-reduced-motion: reduce)').matches ? 'ON' : 'off'}`, `Scenes moving: ${document.querySelectorAll('.scene-on').length}`, `Lost: ${lost}`, `Error: ${bad}`, `Graphics: ${gpu}`, `Screen: ${innerWidth} x ${innerHeight}`]); }, 1000);
    return () => { clearTimeout(t); clearInterval(every); cancelAnimationFrame(raf); removeEventListener('webglcontextlost', drop, true); removeEventListener('error', oops); };
  }, []);
  /* A link to a part of the page still lands on it when the page grows while it loads, unless the visitor has already moved */
  useEffect(() => {
    if (location.hash.length < 2) return; let mine = false; const el = document.getElementById(decodeURIComponent(location.hash.slice(1))), moved = () => { mine = true; }, go = () => { if (!mine) el?.scrollIntoView({ behavior: 'instant' }); }, names = ['wheel', 'touchstart', 'keydown', 'pointerdown']; names.forEach(n => addEventListener(n, moved, { passive: true, once: true }));
    go(); const ts = [250, 900, 1800].map(ms => setTimeout(go, ms)); return () => { ts.forEach(clearTimeout); names.forEach(n => removeEventListener(n, moved)); };
  }, []);
  const save = (v: 'on' | 'off') => { try { localStorage.setItem('motion', v); } catch { /* private window */ } if (v === 'on') location.reload(); else setStill(false); };
  return <>
    {info && <pre className="fixed bottom-3 left-3 z-[90] max-w-[92vw] rounded-xl bg-white p-4 text-[.85rem] leading-relaxed whitespace-pre-wrap text-black shadow-xl">{info.join('\n')}</pre>}
    {still && <div role="region" aria-label="Movement" className="fixed inset-x-3 bottom-3 z-[80] mx-auto flex max-w-[460px] flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white p-4 text-black shadow-2xl"><p className="min-w-[180px] flex-1 text-[1rem] leading-snug">Your device asks websites to stand still, so the 3D is paused.</p><div className="flex gap-2"><button type="button" onClick={() => save('on')} className="min-h-11 rounded-xl bg-[#2f5cff] px-4 font-[640] text-white">Play the 3D</button><button type="button" onClick={() => save('off')} className="min-h-11 rounded-xl px-3 font-[600] underline underline-offset-4">Keep it still</button></div></div>}
  </>;
}
