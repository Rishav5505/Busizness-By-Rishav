import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/data';
import { siteUrl } from '@/lib/util';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return ['', '/work', '/about', '/contact', ...(await getProjects()).map(p => `/work/${p.slug}`)].map(p => ({ url: siteUrl() + p }));
}
