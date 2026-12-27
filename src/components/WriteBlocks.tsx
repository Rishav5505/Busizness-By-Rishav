'use client';
import { Download, Shuffle } from 'lucide-react';
import { useDeferredValue, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { LightSwitch } from './LightSwitch';
import { Scene } from './three/Scene';
import type { AnyShape, ShapeName } from './three/shapes';
import { Button } from './ui/button';

const MODELS: [ShapeName, string][] = [['gem', 'Gem'], ['rocket', 'Rocket'], ['car', 'Car'], ['house', 'House'], ['globe', 'Globe'], ['wave', 'Wave'], ['knot', 'Knot'], ['helix', 'Helix'], ['core', 'Cube'], ['cap', 'Cap'], ['bag', 'Bag'], ['ask', 'Question']];
/** Type a word and the blocks spell it. The full version adds ready models and a picture to keep. */
export function WriteBlocks({ full }: { full?: boolean }) {
  const [text, setText] = useState(''), [model, setModel] = useState<ShapeName | null>(null), [note, setNote] = useState(''), snap = useRef<(() => string) | null>(null);
  const word = useDeferredValue(text.trim()), shape: AnyShape = model ?? (word ? `word:${word}` : 'hello');
  const save = async () => {
    if (!snap.current) return setNote('The 3D scene is not running on this device, so there is no picture to save.');
    const img = new Image(); img.src = snap.current(); await img.decode(); const c = document.createElement('canvas'); c.width = 1600; c.height = 1000; const g = c.getContext('2d')!, k = Math.min(1600 / img.width, 1000 / img.height), glow = g.createRadialGradient(800, 520, 0, 800, 520, 820);
    glow.addColorStop(0, getComputedStyle(document.documentElement).getPropertyValue('--color-blue').trim() + '66'); glow.addColorStop(1, '#07080b00'); g.fillStyle = '#07080b'; g.fillRect(0, 0, 1600, 1000); g.fillStyle = glow; g.fillRect(0, 0, 1600, 1000); g.drawImage(img, (1600 - img.width * k) / 2, (1000 - img.height * k) / 2, img.width * k, img.height * k);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `${(word || model || 'hello').replace(/[^\p{L}\p{N}]+/gu, '-')}.png`; a.click(); setNote('Your picture is in your downloads.');
  };
  return (
    <div className="relative">
      <Scene shape={shape} count={1400} snap={snap} poster="hello" fallback={<p className="big caps absolute inset-0 grid place-items-center text-[clamp(3rem,14vw,11rem)]">{word || 'Hello'}</p>} className={full ? 'h-[60vw] max-h-[50svh] min-h-[240px]' : 'h-[46vw] max-h-[620px] min-h-[220px]'} />
      <div className="wrap relative grid justify-items-center gap-5">
        <div className="glass flex w-full max-w-xl items-center gap-2 rounded-2xl p-2 pl-5 focus-within:border-sky"><label htmlFor="word" className="shrink-0 text-soft max-sm:sr-only">Write</label><input id="word" value={text} maxLength={12} autoComplete="off" spellCheck={false} placeholder="Your name" onChange={e => { setText(e.target.value); setModel(null); setNote(''); }} className="min-h-12 w-full bg-transparent text-[1.2rem] outline-none placeholder:text-soft" />{full ? <Button type="button" size="md" onClick={save} className="shrink-0"><Download aria-hidden="true" />Save<span className="max-sm:sr-only">picture</span></Button> : <span className="shrink-0 pr-3 text-[.95rem] whitespace-nowrap text-soft max-sm:hidden">12 letters, any language</span>}</div>
        <p role="status" className={cn('text-soft', !note && 'sr-only')}>{note}</p>
        {full && <><div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Ready models">{MODELS.map(([k, t]) => <button key={k} type="button" aria-pressed={model === k} onClick={() => setModel(model === k ? null : k)} className={cn('min-h-12 rounded-xl border px-5 transition-colors', model === k ? 'border-ink bg-ink text-night' : 'border-line hover:bg-ink/10')}>{t}</button>)}<button type="button" onClick={() => setModel(m => { const rest = MODELS.filter(x => x[0] !== m); return rest[Math.floor(Math.random() * rest.length)][0]; })} className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-5 hover:bg-ink/10"><Shuffle className="size-4.5" aria-hidden="true" />Surprise me</button></div><LightSwitch /></>}
      </div>
    </div>
  );
}
