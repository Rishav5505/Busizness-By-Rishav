import { z } from 'zod';

const text = (max: number) => z.string().trim().max(max, `Keep it under ${max.toLocaleString('en-US')} characters`).default('');
const email = z.string().trim().toLowerCase().max(200).pipe(z.email('Enter an email address like name@company.com'));
const name = z.string().trim().min(2, 'Enter your name').max(80, 'Keep it under 80 characters');
/** Empty is fine. Otherwise 10 to 15 digits, with an optional country code. */
const phone = z.string().trim().default('').transform(s => s.replace(/[\s().-]/g, '')).pipe(z.string().regex(/^(\+?\d{10,15})?$/, 'Enter at least 10 digits, or leave it empty'));
const link = z.string().trim().max(300).default('').refine(s => !s || /^https?:\/\/[^\s.]+\.[^\s]+$/.test(s), 'Start the link with https://');

export const messageSchema = z.object({ name, email, phone, message: z.string().trim().min(10, 'Tell us a little more, at least 10 characters').max(4000, 'Keep it under 4,000 characters') });
export const projectSchema = z.object({ name, email, phone, business: text(120), need: z.string().trim().min(1, 'Choose what you need').max(80), budget: text(60), timeline: text(60), message: z.string().trim().min(20, 'Describe the project in at least 20 characters').max(4000, 'Keep it under 4,000 characters') });
export const careerSchema = z.object({ name, email, phone, need: z.string().trim().min(2, 'Tell us what you do').max(80), link, message: z.string().trim().min(20, 'Write at least 20 characters').max(4000, 'Keep it under 4,000 characters') });
export const meetingSchema = z.object({ name, email, topic: text(600), timezone: text(60), startsAt: z.iso.datetime('Choose a time') });
export const subscribeSchema = z.object({ email });

/** People need a moment to fill in a form. Scripts do not. */
export const looksLikeBot = (v: Record<string, unknown>, now = Date.now()) => Boolean(v.website) || (Number(v.opened) > 0 && now - Number(v.opened) < 1500);
