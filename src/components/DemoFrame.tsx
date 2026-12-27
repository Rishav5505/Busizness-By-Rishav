'use client';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';

/** A demo shop from this website, or a real website that starts after a click so nothing loads from outside before that */
export function DemoFrame({ src, title, poster }: { src: string; title: string; poster?: string }) {
  const [phone, setPhone] = useState(false), [run, setRun] = useState(!poster);
  return (
    <section id="demo" className="border-t border-line bg-coal py-8"><div className="wrap">
      <div className="mb-5 flex flex-wrap items-center gap-2"><p className="mr-auto max-w-[60ch] text-soft">{poster ? `This is the real ${title} website. Its server may need a minute to wake up.` : 'Live demo. Nothing you do here is sent to anyone.'}</p>
        {[['Computer', false], ['Phone', true]].map(([t, on]) => <Button key={String(t)} type="button" size="md" variant={phone === on ? 'light' : 'ghost'} className="max-md:hidden" aria-pressed={phone === on} onClick={() => setPhone(on as boolean)}>{t}</Button>)}
        <Button asChild size="md" variant="line"><a href={src} target="_blank" rel="noopener">Open full screen</a></Button></div>
      <div className={phone ? 'frame ph' : 'frame'}>{run ? <iframe src={src} title={`${title} ${poster ? '' : 'demo '}website`} loading="lazy" data-lenis-prevent {...(poster && { sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups', referrerPolicy: 'no-referrer' as const })} />
        : <button type="button" onClick={() => setRun(true)} className="group relative block size-full bg-night"><img src={poster} alt="" className="size-full object-cover object-top opacity-45 blur-[2px] transition-[opacity,scale] duration-700 group-hover:scale-102 group-hover:opacity-60" /><span className="absolute inset-0 grid place-items-center"><span className="flex items-center gap-3 rounded-2xl bg-white px-7 py-5 text-[1.15rem] font-[640] text-night shadow-2xl"><Play className="size-5 fill-current" aria-hidden="true" />Start {title} here</span></span></button>}</div>
    </div></section>
  );
}
