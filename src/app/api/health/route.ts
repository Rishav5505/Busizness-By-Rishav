import { sql } from 'drizzle-orm';
import { getDb } from '@/db';

export const dynamic = 'force-dynamic';
/** For uptime monitors: 200 when the site and database both work */
export async function GET() {
  try { await (await getDb()).execute(sql`select 1`); return Response.json({ ok: true }); }
  catch (e) { console.error(e); return Response.json({ ok: false }, { status: 503 }); }
}
