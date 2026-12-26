export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'project';

/** Black or white text, whichever reads better on the colour */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#0c1230' : '#ffffff';
}

/** 98765 43210 or +91 98765 43210 becomes 919876543210 */
export const waNumber = (s: string) => { const d = s.replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
export const waLink = (to: string, text: string) => `https://wa.me/${waNumber(to)}?text=${encodeURIComponent(text)}`;
export const siteUrl = () => (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')).replace(/\/$/, '');
