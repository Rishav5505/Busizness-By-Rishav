import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PrintButton, QuoteAnswer } from '@/components/RoomForms';
import { getSettings } from '@/lib/data';
import { expired, money, totals } from '@/lib/money';
import { getQuote } from '@/lib/rooms';
import { longDate } from '@/lib/util';

export const metadata: Metadata = { title: 'Your quote', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default async function QuotePage({ params }: { params: Promise<{ token: string }> }) {
  const [x, s] = await Promise.all([getQuote((await params).token), getSettings()]); if (!x) notFound();
  const { quote: q, client, room } = x, t = totals(q.lines, q.taxPercent), $ = (c: number) => money(c, q.currency), late = q.status === 'sent' && expired(q.validUntil), day = (d: string) => longDate(`${d}T00:00:00+05:30`);
  return (
    <div className="pt-32 sm:pt-40"><div className="wrap max-w-[980px]!"><div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden"><Link href={`/room/${room}`} className="inline-flex min-h-11 items-center text-sky underline underline-offset-4">Back to your project</Link><PrintButton /></div>
      <article className="paper sheet rounded-3xl p-[clamp(24px,5vw,64px)]"><header className="flex flex-wrap items-start justify-between gap-6"><div><p className="text-soft">Quote {String(q.id).padStart(4, '0')} for {client}</p><h1 className="h-lg mt-2 text-[clamp(1.9rem,4vw,3.2rem)]">{q.title}</h1></div><address className="text-right text-soft not-italic"><strong className="text-ink">{s.brand}</strong>{[s.address, s.email, s.phone].filter(Boolean).map(l => <span key={l} className="block">{l}</span>)}</address></header>
        <p className="mt-6 text-soft">Written on {longDate(q.createdAt)}.{q.validUntil && ` Open until ${day(q.validUntil)}.`}</p>
        <table className="mt-10 w-full text-left"><thead><tr className="border-b-2 border-ink"><th className="py-3 font-[640]">Work</th><th className="py-3 text-right font-[640]">Price</th></tr></thead><tbody>{q.lines.map((l, i) => <tr key={i} className="border-b border-line align-top"><td className="py-4 pr-6 [overflow-wrap:anywhere]">{l.name}</td><td className="py-4 text-right whitespace-nowrap tabular-nums">{$(l.cents)}</td></tr>)}</tbody>
          <tfoot>{q.taxPercent > 0 && <><tr><td className="pt-4 text-soft">Before tax</td><td className="pt-4 text-right tabular-nums">{$(t.net)}</td></tr><tr><td className="pt-1 text-soft">Tax, {q.taxPercent}%</td><td className="pt-1 text-right tabular-nums">{$(t.tax)}</td></tr></>}<tr><td className="pt-5 text-[1.35rem] font-[700]">Total</td><td className="pt-5 text-right text-[1.35rem] font-[700] whitespace-nowrap tabular-nums">{$(t.sum)}</td></tr></tfoot></table>
        {q.note && <p className="mt-10 max-w-[64ch] whitespace-pre-wrap text-soft">{q.note}</p>}
        <div className="mt-12 border-t border-line pt-10">{q.status === 'accepted' ? <p role="status" className="text-[1.15rem] text-good">Accepted by {q.answeredBy} on {longDate(q.answeredAt!)}. We will write to you about the start.</p> : q.status === 'declined' ? <p role="status">This quote was declined on {longDate(q.answeredAt!)}. If something can change, write to us in your project page.</p> : late ? <p role="status">This quote ended on {day(q.validUntil!)}. Write to us and we will send a fresh one.</p> : <QuoteAnswer token={q.token} total={$(t.sum)} />}</div></article></div></div>
  );
}
