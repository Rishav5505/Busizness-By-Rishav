import { sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { getDb } from '@/db';
import { views } from '@/db/schema';
import { getPosts, getProjects } from '@/lib/data';
import { PAGES } from '@/lib/pages';

/** Adds one to the count of a page. No address, cookie or device detail is stored, and our own visits do not count. */
export async function POST(r: Request) {
  const done = new Response(null, { status: 204 }), path = (await r.text().catch(() => '')).slice(0, 120);
  if (/bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(r.headers.get('user-agent') ?? 'bot') || (await cookies()).has('nw_session')) return done;
  /* Only pages that exist are counted, so nobody can fill the table with invented ones */
  if (!PAGES.includes(path) && !(await getProjects()).some(p => path === `/work/${p.slug}`) && !(await getPosts()).some(p => path === `/blog/${p.slug}`)) return done;
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  await (await getDb()).insert(views).values({ day, path }).onConflictDoUpdate({ target: [views.day, views.path], set: { n: sql`${views.n} + 1` } });
  return done;
}
