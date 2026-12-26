'use client';
import { useState } from 'react';
import { Button } from './ui/button';

export function DemoFrame({ src, title }: { src: string; title: string }) {
  const [phone, setPhone] = useState(false);
  return (
    <section id="demo" className="border-t border-line bg-coal py-8"><div className="wrap">
      <div className="mb-5 flex flex-wrap items-center gap-2"><p className="mr-auto text-soft">Live demo. Nothing you do here is sent to anyone.</p>
        {[['Computer', false], ['Phone', true]].map(([t, on]) => <Button key={String(t)} type="button" size="md" variant={phone === on ? 'light' : 'ghost'} className="max-md:hidden" aria-pressed={phone === on} onClick={() => setPhone(on as boolean)}>{t}</Button>)}
        <Button asChild size="md" variant="line"><a href={src} target="_blank">Open full screen</a></Button></div>
      <div className={phone ? 'frame ph' : 'frame'}><iframe src={src} title={`${title} demo website`} loading="lazy" data-lenis-prevent /></div>
    </div></section>
  );
}
