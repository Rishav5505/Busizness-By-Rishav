'use server';
import { and, eq, gte, isNull, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getDb } from '@/db';
import { quotes, reviews, roomPosts } from '@/db/schema';
import { STEPS } from '@/content/rooms';
import { allow } from '@/lib/auth';
import { notifyOwner } from '@/lib/mail';
import { money, totals } from '@/lib/money';
import { getQuote, getRoom } from '@/lib/rooms';
import type { FormState } from './actions';

const read = (f: FormData) => Object.fromEntries([...f].filter(([k, v]) => typeof v === 'string' && !k.startsWith('$'))) as Record<string, string>;
const GONE = 'This link no longer works. Please write to us.', BUSY = 'That was a lot at once. Please try again in an hour.', FAILED = 'This was not saved. Please try again in a minute.';
const messageSchema = z.object({ body: z.string().trim().min(2, 'Write your message first').max(4000, 'Keep it under 4,000 characters') });
const reviewSchema = z.object({ name: z.string().trim().min(2, 'Enter your name').max(80), role: z.string().trim().max(80).default(''), quote: z.string().trim().min(20, 'Write at least 20 characters').max(600, 'Keep it under 600 characters'), agree: z.literal('on', 'Tick the box so we may show it') });
const nameSchema = z.object({ name: z.string().trim().min(2, 'Enter your full name').max(80), agree: z.literal('on', 'Tick the box to accept') });

export async function sendRoomMessage(_: FormState, f: FormData): Promise<FormState> {
  const values = read(f), got = messageSchema.safeParse(values); if (!got.success) return { errors: z.flattenError(got.error).fieldErrors, values };
  try {
    const x = await getRoom(values.token ?? ''); if (!x) return { error: GONE, values };
    if (!(await allow('room', 20, 60))) return { error: BUSY, values };
    await (await getDb()).insert(roomPosts).values({ roomId: x.room.id, fromClient: true, body: got.data.body });
    await notifyOwner(`${x.room.client} wrote in "${x.room.title}"`, { message: got.data.body }, x.room.email || undefined);
    revalidatePath(`/room/${x.room.token}`); return { ok: true };
  } catch (e) { console.error('room message failed', e); return { error: FAILED, values }; }
}
export async function sendReview(_: FormState, f: FormData): Promise<FormState> {
  const values = read(f), got = reviewSchema.safeParse(values); if (!got.success) return { errors: z.flattenError(got.error).fieldErrors, values };
  try {
    const x = await getRoom(values.token ?? ''); if (!x || x.room.stage < STEPS.length - 1) return { error: GONE, values };
    if (!(await allow('room', 20, 60))) return { error: BUSY, values };
    const { name, role, quote } = got.data;
    await (await getDb()).insert(reviews).values({ roomId: x.room.id, name, role, quote }).onConflictDoNothing();
    await notifyOwner(`New review from ${name}`, { review: quote, project: x.room.title });
    revalidatePath(`/room/${x.room.token}`); return { ok: true, name };
  } catch (e) { console.error('review failed', e); return { error: FAILED, values }; }
}
async function answer(f: FormData, status: 'accepted' | 'declined', by: string): Promise<FormState> {
  const x = await getQuote(String(f.get('token') ?? '')); if (!x) return { error: GONE };
  if (!(await allow('room', 20, 60))) return { error: BUSY };
  /* The database decides, so a quote can be answered only once and never after its last day */
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const done = await (await getDb()).update(quotes).set({ status, answeredBy: by, answeredAt: new Date() }).where(and(eq(quotes.id, x.quote.id), eq(quotes.status, 'sent'), or(isNull(quotes.validUntil), gte(quotes.validUntil, today)))).returning({ id: quotes.id });
  if (!done.length) return { error: 'This quote was already answered or has expired. Reload the page to see it.' };
  await notifyOwner(`Quote ${status}: ${x.quote.title}`, { client: x.client, name: by, total: money(totals(x.quote.lines, x.quote.taxPercent).sum, x.quote.currency) });
  revalidatePath(`/quote/${x.quote.token}`); revalidatePath(`/room/${x.room}`); return { ok: true, name: by };
}
export async function acceptQuote(_: FormState, f: FormData): Promise<FormState> {
  const values = read(f), got = nameSchema.safeParse(values); if (!got.success) return { errors: z.flattenError(got.error).fieldErrors, values };
  try { return await answer(f, 'accepted', got.data.name); } catch (e) { console.error('quote failed', e); return { error: FAILED, values }; }
}
export async function declineQuote(_: FormState, f: FormData): Promise<FormState> { try { return await answer(f, 'declined', ''); } catch (e) { console.error('quote failed', e); return { error: FAILED }; } }
