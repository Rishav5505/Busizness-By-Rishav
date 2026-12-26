import type { MetadataRoute } from 'next';
import { getPosts, getProjects } from '@/lib/data';
import { siteUrl } from '@/lib/util';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [work, posts] = await Promise.all([getProjects(), getPosts()]), url = siteUrl();
  return [...['', '/about', '/services', '/solutions', '/work', '/technologies', '/blog', '/careers', '/contact', '/privacy', '/terms', ...work.map(p => `/work/${p.slug}`)].map(p => ({ url: url + p })), ...posts.map(p => ({ url: `${url}/blog/${p.slug}`, lastModified: p.updatedAt }))];
}
