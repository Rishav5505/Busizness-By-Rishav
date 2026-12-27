import { count, desc, eq } from 'drizzle-orm';
import Link from 'next/link';
import { STEPS } from '@/content/rooms';
import { getDb } from '@/db';
import { quotes, reviews, rooms } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';

export default async function Rooms() {
  await requireAdmin(); const db = await getDb();
  const [all, waiting, fresh] = await Promise.all([db.select().from(rooms).orderBy(desc(rooms.open), desc(rooms.id)), db.select({ id: quotes.roomId, n: count() }).from(quotes).where(eq(quotes.status, 'sent')).groupBy(quotes.roomId), db.select({ id: reviews.roomId }).from(reviews).where(eq(reviews.approved, false))]);
  return (<><div className="row"><h1>Clients</h1><Link className="btn" href="/admin/rooms/new">Open a client room</Link></div><p className="soft" style={{ marginBottom: 18 }}>Each client gets a private page with the progress, your updates, quotes and, at the end, a place for a review.</p>
    {all.map(r => <article className="item row" key={r.id}><div><h3>{r.title} <span className={`pill ${!r.open ? '' : r.stage === STEPS.length - 1 ? 'won' : 'new'}`}>{r.open ? STEPS[r.stage]?.[0] : 'Closed'}</span></h3><p className="soft">{r.client}{waiting.some(w => w.id === r.id) && '. Quote waiting for an answer'}{fresh.some(w => w.id === r.id) && '. New review to approve'}</p></div><Link className="link" href={`/admin/rooms/${r.id}`}>Open</Link></article>)}
    {!all.length && <div className="item"><p>No clients yet. Open a room here, or use the button next to an enquiry.</p></div>}</>);
}
