import 'server-only';
import { and, asc, desc, eq, gte, lte } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import { getDb } from '@/db';
import { meetings, posts, projects, settings } from '@/db/schema';
import { BRAND } from '@/content/site';
import { freeSlots } from '@/lib/slots';

export const SETTING_KEYS = ['brand', 'email', 'phone', 'whatsapp', 'address', 'booking', 'linkedin', 'github', 'instagram', 'typeface', 'light'] as const;
export type Settings = Record<(typeof SETTING_KEYS)[number], string>;

const DEFAULTS: Partial<Settings> = { brand: BRAND, typeface: 'mixed', light: 'blue' };
/* Public pages read through this cache. Saving in /admin clears the matching tag. */
export const getSettings = unstable_cache(async (): Promise<Settings> => {
  const v = Object.fromEntries((await (await getDb()).select().from(settings)).map(r => [r.key, r.value]));
  return Object.fromEntries(SETTING_KEYS.map(k => [k, v[k] || DEFAULTS[k] || ''])) as Settings;
}, ['settings3'], { tags: ['settings'] });

export const getProjects = unstable_cache(async () => (await getDb()).select().from(projects).where(eq(projects.published, true)).orderBy(asc(projects.sort), asc(projects.id)), ['projects2'], { tags: ['projects'] });
export const getProject = async (slug: string) => (await getProjects()).find(p => p.slug === slug) ?? null;

/* Dates come back from the cache as strings, so they are stored that way */
export const getPosts = unstable_cache(async () => (await (await getDb()).select().from(posts).where(and(eq(posts.published, true), lte(posts.publishedAt, new Date()))).orderBy(desc(posts.publishedAt))).map(p => ({ ...p, publishedAt: p.publishedAt.toISOString(), updatedAt: p.updatedAt.toISOString() })), ['posts'], { tags: ['posts'], revalidate: 600 });
export const getPost = async (slug: string) => (await getPosts()).find(p => p.slug === slug) ?? null;

export async function getOpenDays() {
  const now = new Date(), rows = await (await getDb()).select({ at: meetings.startsAt }).from(meetings).where(and(eq(meetings.cancelled, false), gte(meetings.startsAt, now)));
  return freeSlots(now, rows.map(r => r.at.toISOString()));
}
