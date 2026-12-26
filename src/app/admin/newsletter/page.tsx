import { desc } from 'drizzle-orm';
import { getDb } from '@/db';
import { subscribers } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { removeSubscriber } from '../actions';
import { Confirm } from '../forms';

export default async function Newsletter() {
  await requireAdmin();
  const rows = await (await getDb()).select().from(subscribers).orderBy(desc(subscribers.createdAt)).limit(1000), yes = rows.filter(r => r.confirmed);
  return (<><div className="row"><h1>Newsletter</h1></div><p className="soft" style={{ marginBottom: 18 }}>{rows.length} addresses, {yes.length} confirmed. Write only to confirmed addresses, and include each person’s own removal link.</p>
    {yes.length > 0 && <div className="item f"><label htmlFor="all">Confirmed addresses, ready to copy</label><textarea id="all" readOnly rows={3} defaultValue={yes.map(r => r.email).join(', ')} /></div>}
    {rows.map(r => <article className="item row" key={r.id}><div><strong>{r.email}</strong> <span className={r.confirmed ? 'pill won' : 'pill'}>{r.confirmed ? 'Confirmed' : 'Not confirmed'}</span><br /><span className="soft">Removal link: /newsletter?token={r.token}</span></div><form action={removeSubscriber}><input type="hidden" name="id" value={r.id} /><Confirm>Remove</Confirm></form></article>)}
    {!rows.length && <div className="item"><p>Nobody has subscribed yet.</p></div>}</>);
}
