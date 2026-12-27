'use server';
import { and, asc, count, desc, eq, gte, sum } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getDb } from '@/db';
import { enquiries, meetings, views } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { officeAnswer } from '@/lib/call/owner';
import type { Reply, Turn } from '@/lib/call/types';

const turn = z.object({ text: z.string().trim().min(1).max(500), lang: z.enum(['en', 'hi']), draft: z.object({ task: z.literal('mark').optional(), mark: z.number().int().positive().optional() }) });
export async function officeTurn(input: Turn): Promise<Reply | { error: string }> {
  await requireAdmin(); const got = turn.safeParse(input); if (!got.success) return { error: 'Please say it again.' };
  const db = await getDb(), fresh = eq(enquiries.status, 'new'), day = (n: number) => new Date(Date.now() - n * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const [news, [n], calls, seen] = await Promise.all([db.select({ id: enquiries.id, name: enquiries.name, need: enquiries.need, message: enquiries.message }).from(enquiries).where(fresh).orderBy(desc(enquiries.createdAt)).limit(5), db.select({ n: count() }).from(enquiries).where(fresh), db.select({ name: meetings.name, topic: meetings.topic, at: meetings.startsAt }).from(meetings).where(and(eq(meetings.cancelled, false), gte(meetings.startsAt, new Date()))).orderBy(asc(meetings.startsAt)).limit(10), db.select({ day: views.day, n: sum(views.n).mapWith(Number) }).from(views).where(gte(views.day, day(6))).groupBy(views.day)]);
  const { mark, ...r } = officeAnswer({ ...got.data, zone: 'Asia/Kolkata' }, { fresh: news.map(e => ({ ...e, message: e.message.slice(0, 600) })), freshCount: n.n, calls: calls.map(c => ({ name: c.name, topic: c.topic, startsAt: c.at.toISOString() })), today: seen.find(v => v.day === day(0))?.n ?? 0, week: seen.reduce((a, v) => a + v.n, 0) });
  if (mark) { await db.update(enquiries).set({ status: 'contacted' }).where(and(eq(enquiries.id, mark), fresh)); revalidatePath('/admin'); }
  return r;
}
