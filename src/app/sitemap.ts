import type { MetadataRoute } from 'next';
import { getPosts, getProjects } from '@/lib/data';
import { PAGES } from '@/lib/pages';
import { siteUrl } from '@/lib/util';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [work, posts] = await Promise.all([getProjects(), getPosts()]), url = siteUrl();
  return [...[...PAGES.filter(p => p !== '/saved').map(p => p === '/' ? '' : p), ...work.map(p => `/work/${p.slug}`)].map(p => ({ url: url + p })), ...posts.map(p => ({ url: `${url}/blog/${p.slug}`, lastModified: p.updatedAt }))];
}
