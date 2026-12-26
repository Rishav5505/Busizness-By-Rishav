'use client';
import { useState } from 'react';

export function DemoFrame({ src, title }: { src: string; title: string }) {
  const [phone, setPhone] = useState(false);
  return (
    <section className="view" id="demo"><div className="wrap">
      <div className="barx"><p>Live demo. Tap around, nothing you do here is sent to anyone.</p>
        <button className="seg" aria-pressed={!phone} onClick={() => setPhone(false)}>Computer</button><button className="seg" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
        <a className="link" href={src} target="_blank">Open full screen</a></div>
      <div className={phone ? 'frame ph' : 'frame'}><iframe src={src} title={`${title} demo website`} loading="lazy" data-lenis-prevent /></div>
    </div></section>
  );
}
