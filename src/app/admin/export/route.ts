import { desc } from 'drizzle-orm';
import { getDb } from '@/db';
import { enquiries } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { csv } from '@/lib/csv';

/** All enquiries as a file for Excel or Google Sheets */
export async function GET() {
  await requireAdmin(); const rows = await (await getDb()).select().from(enquiries).orderBy(desc(enquiries.createdAt));
  const body = csv([['Date', 'Type', 'Status', 'Name', 'Email', 'Phone', 'Company', 'Need', 'Budget', 'When', 'Message', 'Note'], ...rows.map(e => [e.createdAt.toLocaleString('en-CA', { timeZone: 'Asia/Kolkata', hour12: false }).replace(',', ''), e.type, e.status, e.name, e.email, e.phone, e.business, e.need, e.budget, e.timeline, e.message, e.note])]);
  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="enquiries.csv"', 'Cache-Control': 'no-store' } });
}
