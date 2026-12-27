import { count, desc, eq } from 'drizzle-orm';
import Link from 'next/link';
import { getDb } from '@/db';
import { enquiries, STATUSES } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { waLink } from '@/lib/util';
import { deleteEnquiry, saveEnquiry } from './actions';
import { Confirm, Submit } from './forms';
import { roomFromEnquiry } from './room-actions';

const NAMES: Record<string, string> = { new: 'New', contacted: 'Contacted', quoted: 'Quote sent', won: 'Won', lost: 'Lost' };
const TYPES: Record<string, string> = { message: 'Message', project: 'Project', career: 'Job application' };
export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdmin();
  const q = await searchParams, status = STATUSES.find(s => s === q.status), page = Math.max(1, Math.trunc(Number(q.page)) || 1), size = 25, db = await getDb();
  const [rows, counts, s] = await Promise.all([
    db.select().from(enquiries).where(status ? eq(enquiries.status, status) : undefined).orderBy(desc(enquiries.createdAt)).limit(size + 1).offset((page - 1) * size),
    db.select({ status: enquiries.status, n: count() }).from(enquiries).groupBy(enquiries.status), getSettings()]);
  const n = (k?: string) => counts.filter(c => !k || c.status === k).reduce((a, c) => a + c.n, 0), to = (p: number) => `/admin?${new URLSearchParams({ ...(status && { status }), page: String(p) })}`;
  return (<>
    <div className="row"><h1>Enquiries</h1>{n() > 0 && <a className="link" href="/admin/export" download>Download as CSV</a>}</div>
    {!s.whatsapp && <div className="item todo"><strong>Your WhatsApp number is not on the site yet.</strong><br /><Link href="/admin/settings">Add your contact details</Link></div>}
    <nav className="tabs" aria-label="Filter"><Link href="/admin" aria-current={!status ? 'page' : undefined}>All {n()}</Link>{STATUSES.map(k => <Link key={k} href={`/admin?status=${k}`} aria-current={status === k ? 'page' : undefined}>{NAMES[k]} {n(k)}</Link>)}</nav>
    {rows.slice(0, size).map(e => <article className="item enqi" key={e.id}>
      <div><h3>{e.business || e.name} <span className={`pill ${e.status}`}>{NAMES[e.status]}</span></h3><p>{e.name}{e.email && <>, <a href={`mailto:${e.email}`}>{e.email}</a></>}{e.phone && <>, <a href={`tel:${e.phone}`}>{e.phone}</a></>}</p><p className="soft">{e.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}{[TYPES[e.type], e.need, e.budget, e.timeline].filter(Boolean).map(x => `. ${x}`)}</p>{e.link && <p><a href={e.link} target="_blank" rel="noopener noreferrer nofollow">{e.link}</a></p>}{e.message && <pre>{e.message}</pre>}{e.phone && <a className="link" target="_blank" rel="noopener" href={waLink(e.phone, `Hello ${e.name}, this is ${s.brand}. Thank you for your message.`)}>Reply on WhatsApp</a>}</div>
      <div><form action={saveEnquiry} key={e.status + e.note}><input type="hidden" name="id" value={e.id} /><div className="f"><label htmlFor={`s${e.id}`}>Status</label><select id={`s${e.id}`} name="status" defaultValue={e.status}>{STATUSES.map(k => <option key={k} value={k}>{NAMES[k]}</option>)}</select></div><div className="f"><label htmlFor={`n${e.id}`}>Private note</label><textarea id={`n${e.id}`} name="note" rows={2} defaultValue={e.note} /></div><Submit>Save</Submit></form>{e.type !== 'career' && <form action={roomFromEnquiry}><input type="hidden" name="id" value={e.id} /><button className="link">Open a client room</button></form>}<form action={deleteEnquiry}><input type="hidden" name="id" value={e.id} /><Confirm>Delete enquiry</Confirm></form></div>
    </article>)}
    {!rows.length && <div className="item"><p>{status ? 'No enquiries with this status.' : 'No enquiries yet. When someone fills in the form on your website, it shows up here.'}</p></div>}
    <div className="row">{page > 1 ? <Link className="link" href={to(page - 1)}>Newer</Link> : <span />}{rows.length > size && <Link className="link" href={to(page + 1)}>Older</Link>}</div>
  </>);
}
