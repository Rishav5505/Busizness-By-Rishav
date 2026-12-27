'use server';
import { and, eq, inArray } from 'drizzle-orm';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { CURRENCIES, STEPS } from '@/content/rooms';
import { getDb } from '@/db';
import { enquiries, quotes, reviews, roomPosts, rooms } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { sendMail } from '@/lib/mail';
import { toCents } from '@/lib/money';
import { newToken } from '@/lib/rooms';
import { siteUrl } from '@/lib/util';
import type { State } from './actions';

const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim(), num = (f: FormData, k: string) => z.coerce.number().int().positive().parse(f.get(k));
const day = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Check the date').transform(d => d || null);
const show = (id: number, token?: string) => { revalidatePath(`/admin/rooms/${id}`); if (token) revalidatePath(`/room/${token}`); };
const roomSchema = z.object({ title: z.string().min(2, 'Enter a project name').max(120), client: z.string().min(2, 'Enter the name of the client').max(80), email: z.union([z.literal(''), z.email('Check the email address')]), summary: z.string().max(400), stage: z.coerce.number().int().min(0).max(STEPS.length - 1), nextStep: z.string().max(200), due: day, previewUrl: z.string().max(300).refine(s => !s || /^https:\/\/[^\s]+$/.test(s), 'Links must start with https://') });

export async function saveRoom(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  const got = roomSchema.safeParse(Object.fromEntries(['title', 'client', 'email', 'summary', 'stage', 'nextStep', 'due', 'previewUrl'].map(k => [k, str(f, k)]))); if (!got.success) return { error: got.error.issues[0].message };
  const db = await getDb(), id = Number(f.get('id')) || 0, row = { ...got.data, open: f.get('open') === 'on' };
  if (!id) { const [r] = await db.insert(rooms).values({ ...row, open: true, token: newToken() }).returning({ id: rooms.id }); redirect(`/admin/rooms/${r.id}`); }
  const [r] = await db.update(rooms).set(row).where(eq(rooms.id, id)).returning({ token: rooms.token }); if (!r) return { error: 'This room no longer exists' };
  show(id, r.token); return { saved: true };
}
/** Opens a room with the details of an enquiry already filled in */
export async function roomFromEnquiry(f: FormData) {
  await requireAdmin(); const db = await getDb(), [e] = await db.select().from(enquiries).where(eq(enquiries.id, num(f, 'id'))); if (!e) redirect('/admin');
  const [r] = await db.insert(rooms).values({ token: newToken(), title: (e.need || 'New project').slice(0, 120), client: e.name, email: e.email }).returning({ id: rooms.id }); redirect(`/admin/rooms/${r.id}`);
}
export async function deleteRoom(f: FormData) { await requireAdmin(); await (await getDb()).delete(rooms).where(eq(rooms.id, num(f, 'id'))); updateTag('reviews'); redirect('/admin/rooms'); }
/** A fresh link. The old one stops working at once. */
export async function renewLink(f: FormData) { await requireAdmin(); const id = num(f, 'id'); await (await getDb()).update(rooms).set({ token: newToken() }).where(eq(rooms.id, id)); show(id); }

export async function postUpdate(_: State, f: FormData): Promise<State> {
  await requireAdmin(); const body = str(f, 'body'), id = num(f, 'id'); if (body.length < 2 || body.length > 4000) return { error: 'Write between 2 and 4,000 characters' };
  const db = await getDb(), [r] = await db.select().from(rooms).where(eq(rooms.id, id)); if (!r) return { error: 'This room no longer exists' };
  await db.insert(roomPosts).values({ roomId: id, body }); const { brand } = await getSettings();
  if (r.open) await sendMail(r.email, `News about ${r.title}`, `Hello ${r.client},\n\n${body}\n\nSee your project here:\n${siteUrl()}/room/${r.token}\n\n${brand}`);
  show(id, r.token); return { saved: true };
}
export async function deleteUpdate(f: FormData) { await requireAdmin(); const [p] = await (await getDb()).delete(roomPosts).where(eq(roomPosts.id, num(f, 'id'))).returning(); if (p) show(p.roomId); }

export async function saveQuote(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  const names = f.getAll('name').map(x => String(x).trim()), prices = f.getAll('price').map(x => String(x).trim()), lines: { name: string; cents: number }[] = [];
  for (let i = 0; i < Math.min(names.length, 40); i++) { if (!names[i] && !prices[i]) continue; const cents = toCents(prices[i] ?? ''); if (!names[i]) return { error: `Line ${i + 1} needs a description` }; if (cents === null) return { error: `Check the price of “${names[i].slice(0, 40)}”` }; lines.push({ name: names[i].slice(0, 300), cents }); }
  if (!lines.length) return { error: 'Add at least one line' };
  const got = z.object({ title: z.string().min(2, 'Enter a title').max(120), currency: z.enum(CURRENCIES), taxPercent: z.coerce.number('Enter the tax as a whole number').int('Enter the tax as a whole number').min(0).max(50, 'Check the tax'), note: z.string().max(2000), validUntil: day }).safeParse(Object.fromEntries(['title', 'currency', 'taxPercent', 'note', 'validUntil'].map(k => [k, str(f, k)]))); if (!got.success) return { error: got.error.issues[0].message };
  const db = await getDb(), id = Number(f.get('id')) || 0, roomId = num(f, 'roomId'), send = f.get('send') === 'yes', row = { ...got.data, lines, status: send ? 'sent' as const : 'draft' as const };
  const [r] = await db.select().from(rooms).where(eq(rooms.id, roomId)); if (!r) return { error: 'This room no longer exists' };
  /* An answered quote is a record. It cannot be changed any more. */
  const [q] = id ? await db.update(quotes).set({ ...row, answeredAt: null, answeredBy: '' }).where(and(eq(quotes.id, id), eq(quotes.roomId, roomId), inArray(quotes.status, ['draft', 'sent']))).returning() : await db.insert(quotes).values({ ...row, roomId, token: newToken() }).returning();
  if (!q) return { error: 'The client has already answered this quote. Write a new one.' };
  if (send && r.open) { const { brand } = await getSettings(); await sendMail(r.email, `Your quote from ${brand}`, `Hello ${r.client},\n\nHere is the quote for ${q.title}:\n${siteUrl()}/quote/${q.token}\n\n${brand}`); }
  show(roomId, r.token); revalidatePath(`/quote/${q.token}`); return { saved: true };
}
export async function deleteQuote(f: FormData) { await requireAdmin(); const [q] = await (await getDb()).delete(quotes).where(and(eq(quotes.id, num(f, 'id')), inArray(quotes.status, ['draft', 'sent', 'declined']))).returning(); if (q) show(q.roomId); }
export async function showReview(f: FormData) { await requireAdmin(); const [v] = await (await getDb()).update(reviews).set({ approved: f.get('approved') === 'yes' }).where(eq(reviews.id, num(f, 'id'))).returning(); updateTag('reviews'); if (v) show(v.roomId); }
export async function deleteReview(f: FormData) { await requireAdmin(); const [v] = await (await getDb()).delete(reviews).where(eq(reviews.id, num(f, 'id'))).returning(); updateTag('reviews'); if (v) show(v.roomId); }
