import { asc, gte, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { meetings } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { cancelMeeting } from '../actions';
import { Confirm } from '../forms';

export default async function Calls() {
  await requireAdmin();
  const rows = await (await getDb()).select().from(meetings).where(gte(meetings.startsAt, sql`now() - interval '7 days'`)).orderBy(asc(meetings.startsAt));
  return (<><div className="row"><h1>Calls</h1></div><p className="soft" style={{ marginBottom: 18 }}>Times are in India time. Cancelling frees the slot but does not write to the visitor, so email them yourself.</p>
    {rows.map(m => <article className="item enqi" key={m.id}><div><h3>{m.startsAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' })} {m.cancelled && <span className="pill lost">Cancelled</span>}</h3><p>{m.name}, <a href={`mailto:${m.email}`}>{m.email}</a></p><p className="soft">Their time zone: {m.timezone || 'not known'}</p>{m.topic && <pre>{m.topic}</pre>}</div>{!m.cancelled && <form action={cancelMeeting}><input type="hidden" name="id" value={m.id} /><Confirm>Cancel this call</Confirm></form>}</article>)}
    {!rows.length && <div className="item"><p>No calls booked. New bookings from the contact page show up here.</p></div>}</>);
}
