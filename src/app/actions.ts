'use server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { enquiries, meetings, subscribers, type ENQUIRY_TYPES } from '@/db/schema';
import { allow } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { mailIsOn, notifyOwner, sendMail } from '@/lib/mail';
import { careerSchema, looksLikeBot, meetingSchema, messageSchema, projectSchema, subscribeSchema } from '@/lib/schemas';
import { isOpenSlot } from '@/lib/slots';
import { siteUrl, waLink } from '@/lib/util';

export type FormState = { ok?: boolean; name?: string; whatsapp?: string; when?: string; note?: string; error?: string; errors?: Record<string, string[] | undefined>; values?: Record<string, string> };
const read = (f: FormData) => Object.fromEntries([...f].filter(([k, v]) => typeof v === 'string' && !k.startsWith('$'))) as Record<string, string>;
const BUSY = 'You have sent several messages already. Please try again in an hour.', FAILED = 'This was not saved. Please try again in a minute.';

/** Contact, project and career forms share one path: check, limit, save, then notify. */
async function save(type: (typeof ENQUIRY_TYPES)[number], schema: typeof messageSchema | typeof projectSchema | typeof careerSchema, form: FormData): Promise<FormState> {
  const values = read(form);
  if (looksLikeBot(values)) return { ok: true, name: values.name };
  const got = schema.safeParse(values);
  if (!got.success) return { errors: z.flattenError(got.error).fieldErrors, values };
  try {
    if (!(await allow('enquiry', 5, 60))) return { error: BUSY, values };
    const d = got.data, s = await getSettings();
    await (await getDb()).insert(enquiries).values({ ...d, type });
    await notifyOwner(`New ${type} from ${d.name}`, { ...d }, d.email);
    return { ok: true, name: d.name, whatsapp: s.whatsapp && type !== 'career' ? waLink(s.whatsapp, `Hello ${s.brand}, I am ${d.name}. I just wrote to you through your website.`) : undefined };
  } catch (e) { console.error('enquiry failed', e); return { error: FAILED, values }; }
}
export async function sendMessage(_: FormState, f: FormData) { return save('message', messageSchema, f); }
export async function sendProject(_: FormState, f: FormData) { return save('project', projectSchema, f); }
export async function sendCareer(_: FormState, f: FormData) { return save('career', careerSchema, f); }

export async function bookCall(_: FormState, form: FormData): Promise<FormState> {
  const values = read(form);
  if (looksLikeBot(values)) return { ok: true, name: values.name };
  const got = meetingSchema.safeParse(values);
  if (!got.success) return { errors: z.flattenError(got.error).fieldErrors, values };
  const d = got.data;
  if (!isOpenSlot(d.startsAt, new Date())) return { errors: { startsAt: ['That time is no longer open. Choose another one.'] }, values };
  try {
    if (!(await allow('meeting', 4, 60))) return { error: BUSY, values };
    const saved = await (await getDb()).insert(meetings).values({ ...d, startsAt: new Date(d.startsAt) }).onConflictDoNothing().returning({ id: meetings.id });
    if (!saved.length) return { errors: { startsAt: ['Someone just took that time. Choose another one.'] }, values: { ...values, startsAt: '' } };
    const zone = (() => { try { new Intl.DateTimeFormat('en', { timeZone: d.timezone }); return d.timezone || 'Asia/Kolkata'; } catch { return 'Asia/Kolkata'; } })();
    const when = (timeZone: string) => new Date(d.startsAt).toLocaleString('en-GB', { timeZone, dateStyle: 'full', timeStyle: 'short' }) + ` (${timeZone.replace('_', ' ')})`, { brand } = await getSettings();
    await notifyOwner(`Call booked by ${d.name}`, { ...d, India: when('Asia/Kolkata') }, d.email);
    const sent = await sendMail(d.email, `Your call with ${brand}`, `Hello ${d.name},\n\nYour call is booked for ${when(zone)}.\nWe will reply to this address with the meeting link before the call.\n\n${brand}`);
    return { ok: true, name: d.name, when: when(zone), note: sent ? 'We have emailed you the details.' : 'We will email you the meeting link before the call.' };
  } catch (e) { console.error('meeting failed', e); return { error: FAILED, values }; }
}

export async function subscribe(_: FormState, form: FormData): Promise<FormState> {
  const values = read(form);
  if (looksLikeBot(values)) return { ok: true };
  const got = subscribeSchema.safeParse(values);
  if (!got.success) return { errors: z.flattenError(got.error).fieldErrors, values };
  try {
    if (!(await allow('subscribe', 5, 60))) return { error: BUSY, values };
    const db = await getDb(), { email } = got.data, { brand } = await getSettings();
    await db.insert(subscribers).values({ email }).onConflictDoNothing();
    const [s] = await db.select().from(subscribers).where(eq(subscribers.email, email));
    if (!s.confirmed) await sendMail(email, `Confirm your subscription to ${brand}`, `Open this page to confirm that you want our articles by email:\n${siteUrl()}/newsletter?token=${s.token}\n\nIf this was not you, ignore this email.`);
    // The same answer for old and new addresses, so nobody can test who is on the list
    return { ok: true, note: mailIsOn() ? 'Check your inbox and confirm your address.' : 'You are on the list.' };
  } catch (e) { console.error('subscribe failed', e); return { error: FAILED, values }; }
}

const token = (f: FormData) => z.uuid().safeParse(f.get('token')).data;
export async function confirmSubscription(_: FormState, f: FormData): Promise<FormState> {
  const t = token(f), rows = t ? await (await getDb()).update(subscribers).set({ confirmed: true }).where(eq(subscribers.token, t)).returning() : [];
  return rows.length ? { ok: true, note: 'Your address is confirmed.' } : { error: 'This link does not work any more. Subscribe again to get a new one.' };
}
export async function leaveNewsletter(_: FormState, f: FormData): Promise<FormState> {
  const t = token(f); if (t) await (await getDb()).delete(subscribers).where(eq(subscribers.token, t));
  return { ok: true, note: 'Your address has been removed.' };
}
