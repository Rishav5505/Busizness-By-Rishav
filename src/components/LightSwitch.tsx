'use client';
import { useEffect, useState } from 'react';
import { currentLight, LIGHTS, onLight, setLight } from '@/content/look';
import { cn } from '@/lib/cn';

/** Four small lamps. Picking one recolours the buttons, the glow and every 3D block. */
export function LightSwitch({ className }: { className?: string }) {
  const [on, set] = useState('');
  useEffect(() => { const f = () => set(currentLight()[0]); f(); return onLight(f); }, []);
  return <div role="group" aria-label="Colour of the light" className={cn('flex items-center', className)}>{LIGHTS.map(([k, n, c, a, b]) => <button key={k} type="button" aria-label={n} aria-pressed={on === k} onClick={() => setLight(k)} className="grid size-11 place-items-center rounded-full"><span className={cn('size-5 rounded-full transition-transform duration-300', on === k ? 'scale-110 ring-2 ring-white ring-offset-3 ring-offset-night' : 'hover:scale-125')} style={{ background: `linear-gradient(135deg, ${a}, ${b})`, borderColor: c }} /></button>)}</div>;
}
