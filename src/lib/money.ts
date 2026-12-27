import type { QuoteLine } from '@/db/schema';

export const money = (cents: number, currency: string) => new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency, minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
/** "40,000" or "₹1,250.50" becomes cents. Anything that is not a price becomes null. */
export function toCents(s: string) { const v = s.replace(/[\s,₹$€£]/g, ''); return /^\d{1,9}(\.\d{1,2})?$/.test(v) ? Math.round(Number(v) * 100) : null; }
export function totals(lines: QuoteLine[], taxPercent: number) { const net = lines.reduce((a, l) => a + l.cents, 0), tax = Math.round(net * taxPercent / 100); return { net, tax, sum: net + tax }; }
/** Dates are plain days, such as 2027-01-31. A quote is still open on its last day, in India time. */
export const expired = (day: string | null, now = new Date()) => Boolean(day) && now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) > day!;
