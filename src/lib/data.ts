import 'server-only';
import { and, asc, eq } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import { getDb } from '@/db';
import { plans, projects, settings } from '@/db/schema';

export const SETTING_KEYS = ['brand', 'phone', 'whatsapp', 'email', 'address'] as const;
export type Settings = Record<(typeof SETTING_KEYS)[number], string>;

/* Public pages read through this cache. Saving in /admin clears the matching tag. */
export const getSettings = unstable_cache(async (): Promise<Settings> => {
  const rows = await (await getDb()).select().from(settings);
  const v = Object.fromEntries(rows.map(r => [r.key, r.value]));
  return { brand: v.brand || 'Nukkad Web', phone: v.phone ?? '', whatsapp: v.whatsapp ?? '', email: v.email ?? '', address: v.address ?? '' };
}, ['settings'], { tags: ['settings'] });

export const getPlans = unstable_cache(async () => (await getDb()).select().from(plans).orderBy(asc(plans.sort), asc(plans.id)), ['plans'], { tags: ['plans'] });

export const getProjects = unstable_cache(async () => (await getDb()).select().from(projects).where(eq(projects.published, true)).orderBy(asc(projects.sort), asc(projects.id)), ['projects'], { tags: ['projects'] });

export const getProject = unstable_cache(async (slug: string) => (await (await getDb()).select().from(projects).where(and(eq(projects.slug, slug), eq(projects.published, true))).limit(1))[0] ?? null, ['project'], { tags: ['projects'] });
