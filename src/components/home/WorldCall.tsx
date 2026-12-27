'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Rise } from '@/components/fx';
import { Scene } from '@/components/three/Scene';
import { Button } from '@/components/ui/button';
import { CALLS } from '@/lib/slots';

const clock = (t: number, timeZone: string) => new Date(t).toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' });
/** A globe, both clocks, and our call hours in the visitor's own time */
export function WorldCall() {
  const [now, setNow] = useState(0), [zone, setZone] = useState('');
  useEffect(() => { const f = () => setNow(Date.now()); f(); setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'); const t = setInterval(f, 10_000); return () => clearInterval(t); }, []);
  const day = Math.floor((now + 198e5) / 864e5) * 864e5 - 198e5, home = !zone || zone === 'Asia/Kolkata' || zone === 'Asia/Calcutta', at = (h: number) => clock(day + h * 36e5, zone || 'Asia/Kolkata'), big = 'block text-[clamp(2.1rem,4vw,3.6rem)] leading-none font-[640] tracking-[-.03em] tabular-nums [font-stretch:112%]';
  return (
    <section className="relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(45%_70%_at_74%_50%,#16246b,transparent_72%)]" /><div className="wrap relative grid items-center gap-x-[4vw] py-16 lg:grid-cols-2 lg:py-10">
      <div className="lg:py-24"><Rise text="Wherever you are, we find an hour" className="h-lg max-w-[12ch]" /><p className="lead mt-6">We work from India and keep call times open six days a week.</p>
        <dl className="mt-10 grid max-w-xl grid-cols-2 gap-x-8 gap-y-7 border-t border-line pt-8"><div><dt className="mb-3 text-soft">India now</dt><dd className={big}>{now ? clock(now, 'Asia/Kolkata') : '--:--'}</dd></div>{!home && <div><dt className="mb-3 text-soft">Your time</dt><dd className={big}>{now ? clock(now, zone) : '--:--'}</dd></div>}<div className="col-span-2"><dt className="text-soft">Our call hours{home ? '' : ' on your clock'}</dt><dd className="mt-1 text-[1.25rem]">{at(CALLS.firstHour)} to {at(CALLS.lastHour)}, Monday to Saturday</dd></div></dl>
        <Button asChild className="mt-9"><Link href="/contact#call">Pick a time</Link></Button></div>
      <Scene shape="globe" className="h-[86vw] max-h-[720px] lg:h-[88svh]" /></div></section>
  );
}
