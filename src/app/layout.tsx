import './globals.css';
import type { Metadata, Viewport } from 'next';
import { TAGLINE } from '@/content/site';
import { START } from '@/content/look';
import { getSettings } from '@/lib/data';
import { siteUrl } from '@/lib/util';

export const dynamic = 'force-dynamic'; // content comes from the database, through the cache in lib/data
export const viewport: Viewport = { themeColor: '#07080b', colorScheme: 'dark' };
export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSettings(), description = 'We design and build AI assistants, custom software, websites and interactive 3D for startups and growing companies.', images = [{ url: '/og.jpg', width: 1200, height: 630, alt: `${brand}, ${TAGLINE}` }];
  return { metadataBase: new URL(siteUrl()), title: { default: `${brand} | ${TAGLINE}`, template: `%s | ${brand}` }, description, alternates: { canonical: '/' }, openGraph: { type: 'website', siteName: brand, title: `${brand} | ${TAGLINE}`, description, images }, twitter: { card: 'summary_large_image' } };
}
export default async function Root({ children }: { children: React.ReactNode }) {
  const { typeface, light } = await getSettings();
  return <html lang="en" data-type={typeface} data-light={light} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: START }} /></head><body>{children}</body></html>;
}
