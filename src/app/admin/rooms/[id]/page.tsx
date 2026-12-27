import { asc, desc, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { getDb } from '@/db';
import { quotes, reviews, roomPosts, rooms } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { mailIsOn } from '@/lib/mail';
import { money, totals } from '@/lib/money';
import { longDate, siteUrl } from '@/lib/util';
import { Confirm, Submit } from '../../forms';
import { deleteQuote, deleteReview, deleteRoom, deleteUpdate, renewLink, showReview } from '../../room-actions';
import { CopyLink, QuoteForm, RoomForm, UpdateForm } from '../../room-forms';

const STATE: Record<string, [string, string]> = { draft: ['Draft', ''], sent: ['Sent', 'new'], accepted: ['Accepted', 'won'], declined: ['Declined', 'lost'] };
const Id = ({ id }: { id: number }) => <input type="hidden" name="id" value={id} />;
export default async function RoomAdmin({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); const { id } = await params;
  if (id === 'new') return <><h1 style={{ marginBottom: 20 }}>New client room</h1><RoomForm /></>;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const db = await getDb(), [r] = await db.select().from(rooms).where(eq(rooms.id, +id)); if (!r) notFound();
  const [posts, offers, [review], s] = await Promise.all([db.select().from(roomPosts).where(eq(roomPosts.roomId, r.id)).orderBy(desc(roomPosts.createdAt)), db.select().from(quotes).where(eq(quotes.roomId, r.id)).orderBy(asc(quotes.id)), db.select().from(reviews).where(eq(reviews.roomId, r.id)), getSettings()]), url = `${siteUrl()}/room/${r.token}`, mail = mailIsOn() && Boolean(r.email) && r.open;
  return (<>
    <h1 style={{ marginBottom: 20 }}>{r.title}</h1>
    <section className="item"><h2>Private link for {r.client}</h2><p className="soft" style={{ margin: '6px 0 14px' }}>Anyone with this link can open the room, so send it only to the client.</p><CopyLink url={url} whatsapp={`https://wa.me/?text=${encodeURIComponent(`Hello ${r.client}, this is ${s.brand}. Here is the page for your project: ${url}`)}`} /></section>
    <RoomForm key={`${r.stage}${r.open}`} r={r} />
    <section className="item"><h2 style={{ marginBottom: 16 }}>Updates</h2><UpdateForm id={r.id} mail={mail} />{posts.map(p => <div className="ln" key={p.id}><div><strong>{p.fromClient ? r.client : 'You'}</strong> <span className="soft">{longDate(p.createdAt)}</span><pre>{p.body}</pre></div>{!p.fromClient && <form action={deleteUpdate}><Id id={p.id} /><Confirm>Delete</Confirm></form>}</div>)}</section>
    <section className="item"><h2 style={{ marginBottom: 6 }}>Quotes</h2>
      {offers.map(q => { const sum = money(totals(q.lines, q.taxPercent).sum, q.currency), fixed = q.status === 'accepted' || q.status === 'declined'; return <details key={q.id} className="fold"><summary>{q.title}, {sum} <span className={`pill ${STATE[q.status][1]}`}>{STATE[q.status][0]}</span></summary>{fixed ? <><p>{q.status === 'accepted' ? `Accepted by ${q.answeredBy}` : 'Declined'} on {longDate(q.answeredAt!)}. An answered quote cannot be changed.</p><ul>{q.lines.map((l, i) => <li key={i} className="ln"><span>{l.name}</span><span>{money(l.cents, q.currency)}</span></li>)}</ul></> : <QuoteForm key={q.status} q={q} roomId={r.id} />}{q.status !== 'draft' && <CopyLink url={`${siteUrl()}/quote/${q.token}`} />}{q.status !== 'accepted' && <form action={deleteQuote}><Id id={q.id} /><Confirm>Delete quote</Confirm></form>}</details>; })}
      <details className="fold" key={`new${offers.length}`} open={!offers.length}><summary>Write a new quote</summary><QuoteForm roomId={r.id} /></details></section>
    {review && <section className="item"><h2>Review</h2><pre>{review.quote}</pre><p className="soft" style={{ margin: '8px 0 14px' }}>{[review.name, review.role].filter(Boolean).join(', ')}. {review.approved ? 'It is on your home page.' : 'Only you can see it.'}</p><div className="row" style={{ justifyContent: 'flex-start', marginBottom: 0 }}><form action={showReview}><Id id={review.id} /><input type="hidden" name="approved" value={review.approved ? 'no' : 'yes'} /><Submit>{review.approved ? 'Take off the website' : 'Show on the website'}</Submit></form><form action={deleteReview}><Id id={review.id} /><Confirm>Delete review</Confirm></form></div></section>}
    <div className="row"><form action={renewLink}><Id id={r.id} /><button className="link">Make a new link and stop the old one</button></form><form action={deleteRoom}><Id id={r.id} /><Confirm>Delete this room</Confirm></form></div>
  </>);
}
