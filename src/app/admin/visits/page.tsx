import { count, desc, gte, sum } from 'drizzle-orm';
import { getDb } from '@/db';
import { enquiries, views } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';

const iso = (t: number) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const lastDays = (n: number) => { const now = Date.now(); return Array.from({ length: n }, (_, i) => iso(now - (n - 1 - i) * 864e5)); };
export default async function Visits() {
  await requireAdmin(); const db = await getDb(), days = lastDays(30), from = days[0];
  const [perDay, top, [asked]] = await Promise.all([db.select({ day: views.day, n: sum(views.n).mapWith(Number) }).from(views).where(gte(views.day, from)).groupBy(views.day), db.select({ path: views.path, n: sum(views.n).mapWith(Number) }).from(views).where(gte(views.day, from)).groupBy(views.path).orderBy(desc(sum(views.n))).limit(12), db.select({ n: count() }).from(enquiries).where(gte(enquiries.createdAt, new Date(`${from}T00:00:00+05:30`)))]);
  const got = new Map(perDay.map(d => [d.day, d.n])), all = perDay.reduce((a, d) => a + d.n, 0), max = Math.max(1, ...got.values()), nice = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return (<><div className="row"><h1>Visits</h1></div>
    <section className="item"><h2>{all.toLocaleString('en-IN')} {all === 1 ? 'page view' : 'page views'} in 30 days</h2><p className="soft" style={{ margin: '6px 0 20px' }}>{asked.n} {asked.n === 1 ? 'enquiry' : 'enquiries'} in the same time. Your own visits do not count while you are signed in.</p>
      <div className="bars" role="img" aria-label={`Page views per day. The busiest day had ${max}.`}>{days.map(d => <i key={d} title={`${nice(d)}: ${got.get(d) ?? 0}`} style={{ height: `${(got.get(d) ?? 0) / max * 100}%` }} />)}</div><div className="row soft" style={{ margin: '8px 0 0' }}><span>{nice(days[0])}</span><span>Today</span></div></section>
    <section className="item"><h2 style={{ marginBottom: 8 }}>Pages people open</h2>{top.map(t => <div className="ln" key={t.path}><span>{t.path === '/' ? 'Home page' : t.path}</span><strong>{t.n.toLocaleString('en-IN')}</strong></div>)}{!top.length && <p>Nothing yet. The first visit shows up here.</p>}</section></>);
}
