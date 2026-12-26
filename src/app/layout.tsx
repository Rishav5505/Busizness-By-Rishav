import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow/latin-700.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow/latin-ext-400.css';
import '@fontsource/barlow-condensed/latin-ext-700.css';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { getSettings } from '@/lib/data';
import { siteUrl } from '@/lib/util';

export const dynamic = 'force-dynamic'; // content comes from the database, through the cache in lib/data
export const viewport: Viewport = { themeColor: '#1438d4' };
export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSettings(), description = 'We design and build websites for shops, restaurants, clinics and property dealers. Try five working demos.';
  return { metadataBase: new URL(siteUrl()), title: { default: `${brand} | Websites for local businesses`, template: `%s | ${brand}` }, description, openGraph: { type: 'website', siteName: brand, description, images: ['/og.jpg'] }, twitter: { card: 'summary_large_image' } };
}
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
