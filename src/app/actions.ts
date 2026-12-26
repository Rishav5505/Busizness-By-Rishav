'use server';
import { z } from 'zod';
import { getDb } from '@/db';
import { enquiries } from '@/db/schema';
import { allow } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { waLink } from '@/lib/util';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80, 'Keep it under 80 characters'),
  phone: z.string().trim().transform(s => s.replace(/[\s()-]/g, '')).pipe(z.string().regex(/^\+?\d{10,15}$/, 'Enter a mobile number with at least 10 digits')),
  business: z.string().trim().min(2, 'Enter your business name and city').max(120, 'Keep it under 120 characters'),
  need: z.string().trim().max(60).default(''),
  plan: z.string().trim().max(60).default(''),
  message: z.string().trim().max(2000, 'Keep it under 2,000 characters').default(''),
});

export type EnquiryState = { ok?: boolean; name?: string; whatsapp?: string; error?: string; errors?: Record<string, string[] | undefined>; values?: Record<string, string> };

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  const values = Object.fromEntries([...form].filter(([k, v]) => typeof v === 'string' && !k.startsWith('$'))) as Record<string, string>;
  if (values.website) return { ok: true, name: values.name }; // hidden field: only bots fill it in
  const got = schema.safeParse(values);
  if (!got.success) return { errors: z.flattenError(got.error).fieldErrors, values };
  try {
    if (!(await allow('enquiry', 5, 60))) return { error: 'You have sent several messages already. Please try again in an hour.', values };
    const d = got.data;
    await (await getDb()).insert(enquiries).values(d);
    const s = await getSettings();
    await notify(d, s.brand);
    const text = `Hello ${s.brand}, I am ${d.name} from ${d.business}. I just sent an enquiry on your website${d.need ? ` about a ${d.need.toLowerCase()} website` : ''}.`;
    return { ok: true, name: d.name, whatsapp: s.whatsapp ? waLink(s.whatsapp, text) : undefined };
  } catch (e) {
    console.error('enquiry failed', e);
    return { error: 'Your message was not saved. Please try again in a minute.', values };
  }
}

/** Optional email. An enquiry is already saved by now, so a mail problem never loses it. */
async function notify(d: z.infer<typeof schema>, brand: string) {
  const { RESEND_API_KEY: key, NOTIFY_FROM: from, NOTIFY_TO: to } = process.env;
  if (!key || !from || !to) return;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(5000), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject: `New enquiry for ${brand}: ${d.business.replace(/[\r\n]/g, ' ')}`, text: Object.entries(d).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') }),
    });
    if (!r.ok) console.error('email failed', r.status);
  } catch (e) { console.error('email failed', e); }
}
