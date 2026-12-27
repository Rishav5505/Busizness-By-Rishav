import { ArrowUpRight, Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ReviewForm, RoomMessage } from '@/components/RoomForms';
import { Steps } from '@/components/Mix';
import { Scene } from '@/components/three/Scene';
import { Button } from '@/components/ui/button';
import { STEPS } from '@/content/rooms';
import { cn } from '@/lib/cn';
import { money, totals } from '@/lib/money';
import { getRoom } from '@/lib/rooms';
import { longDate } from '@/lib/util';

export const metadata: Metadata = { title: 'Your project', robots: { index: false, follow: false }, referrer: 'no-referrer' };
const STATE: Record<string, string> = { sent: 'Waiting for you', accepted: 'Accepted', declined: 'Declined' };
export default async function RoomPage({ params }: { params: Promise<{ token: string }> }) {
  const x = await getRoom((await params).token); if (!x) notFound();
  const { room, posts, quotes, reviewed } = x, last = STEPS.length - 1, done = room.stage >= last;
  return (<>
    <section className="relative overflow-hidden pt-36 pb-20 sm:pt-44"><div className="absolute inset-0 bg-[radial-gradient(46%_70%_at_78%_44%,var(--g1),transparent_74%)]" />
      <div className="wrap relative grid items-center gap-x-[5vw] gap-y-10 lg:grid-cols-[1.25fr_1fr]"><div><p className="text-soft">Hello {room.client}, this page is only for you.</p><h1 className="h-lg mt-3">{room.title}</h1>{room.summary && <p className="lead mt-5">{room.summary}</p>}
        <dl className="mt-9 grid gap-x-10 gap-y-5 sm:grid-cols-2">{room.nextStep && <div><dt className="text-soft">Next</dt><dd className="mt-1 text-[1.2rem] leading-snug">{room.nextStep}</dd></div>}{room.due && <div><dt className="text-soft">{done ? 'Went live' : 'Planned for'}</dt><dd className="mt-1 text-[1.2rem]">{longDate(`${room.due}T00:00:00+05:30`)}</dd></div>}</dl>
        {room.previewUrl && <Button asChild className="mt-9"><a href={room.previewUrl} target="_blank" rel="noopener noreferrer">{done ? 'Open the website' : 'Try the current version'}<ArrowUpRight aria-hidden="true" /></a></Button>}</div>
        <Scene shape={done ? 'rocket' : 'tower'} fill={done ? 1 : .3 + .7 * room.stage / last} className="h-[70vw] max-h-[460px] lg:h-[480px]" /></div>
      <ol className="wrap relative mt-14 grid gap-3 sm:grid-cols-5">{STEPS.map(([t, d], i) => <li key={t} aria-current={i === room.stage ? 'step' : undefined} className={cn('rounded-2xl border p-5', i === room.stage ? 'border-blue bg-blue text-white' : i < room.stage ? 'border-line bg-ink/8' : 'border-line text-soft')}><p className="flex items-center justify-between font-[680]">{t}{i < room.stage && <Check className="size-5 text-good" aria-label="Finished" />}</p><p className={cn('mt-2 text-[.95rem] leading-snug', i === room.stage ? 'text-white' : 'text-soft')}>{d}</p></li>)}</ol></section>
    <section className="paper mt-[clamp(70px,11vw,170px)]"><Steps className="text-night" /><div className="wrap grid gap-x-[6vw] gap-y-16 py-20 lg:grid-cols-[1.35fr_1fr]">
      <div><h2 className="h-lg mb-8">Updates</h2><RoomMessage token={room.token} />
        <ul className="mt-10 grid gap-4">{posts.map(p => <li key={p.id} className={cn('max-w-[640px] rounded-3xl p-6', p.fromClient ? 'ml-auto rounded-br-md bg-blue text-white' : 'rounded-bl-md bg-coal')}><p className="[overflow-wrap:anywhere] whitespace-pre-wrap">{p.body}</p><p className={cn('mt-3 text-[.92rem]', p.fromClient ? 'text-white' : 'text-soft')}>{p.fromClient ? 'You' : 'Our team'}, {longDate(p.createdAt)}</p></li>)}{!posts.length && <li className="text-soft">Nothing here yet. Our updates will appear in this place.</li>}</ul></div>
      <div className="grid content-start gap-14">{quotes.length > 0 && <div><h2 className="h-md mb-4">Quotes</h2><ul>{quotes.map(q => <li key={q.id} className="border-t border-line last:border-b"><Link href={`/quote/${q.token}`} className="flex items-center justify-between gap-4 py-5"><span><strong className="font-[640]">{q.title}</strong><br /><span className="text-soft">{STATE[q.status]}</span></span><span className="flex items-center gap-2 whitespace-nowrap">{money(totals(q.lines, q.taxPercent).sum, q.currency)}<ArrowUpRight className="size-5 text-sky" aria-hidden="true" /></span></Link></li>)}</ul></div>}
        {done && <div><h2 className="h-md mb-5">Your review</h2>{reviewed ? <p className="text-soft">We have your review. Thank you.</p> : <ReviewForm token={room.token} client={room.client} />}</div>}</div></div></section>
  </>);
}
