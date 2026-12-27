import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/data';
export const dynamic = 'force-dynamic';
/** Lets people install the website like an app */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { brand } = await getSettings();
  return { name: brand, short_name: brand, start_url: '/', display: 'standalone', background_color: '#07080b', theme_color: '#07080b', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
}
