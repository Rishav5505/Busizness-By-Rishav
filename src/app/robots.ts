import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/util';
export const dynamic = 'force-dynamic';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/demos/', '/newsletter', '/room/', '/quote/'] }, sitemap: siteUrl() + '/sitemap.xml' };
}
