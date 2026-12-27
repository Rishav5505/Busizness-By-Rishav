export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'project';


/** 98765 43210 or +91 98765 43210 becomes 919876543210 */
export const waNumber = (s: string) => { const d = s.replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
export const waLink = (to: string, text: string) => `https://wa.me/${waNumber(to)}?text=${encodeURIComponent(text)}`;
export const siteUrl = () => (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.SITE_ID && process.env.URL /* set by Netlify */ || 'http://localhost:3000')).replace(/\/$/, '');
/** JSON for a script tag, safe against text that contains "</script>" */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
export const longDate = (iso: string | Date) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
