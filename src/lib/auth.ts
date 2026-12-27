import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, lt, sql } from 'drizzle-orm';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getDb } from '@/db';
import { admins, rateLimits, sessions } from '@/db/schema';

const COOKIE = 'nw_session', DAYS = 14;
const sha = (s: string) => createHash('sha256').update(s).digest('hex');

export async function startSession(adminId: number) {
  const token = randomBytes(32).toString('base64url'), expiresAt = new Date(Date.now() + DAYS * 864e5), db = await getDb();
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ tokenHash: sha(token), adminId, expiresAt }); // only the hash is stored
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: expiresAt });
}

export async function endSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await (await getDb()).delete(sessions).where(eq(sessions.tokenHash, sha(token)));
  jar.delete(COOKIE);
}

export const currentAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await (await getDb()).select({ id: admins.id, email: admins.email }).from(sessions).innerJoin(admins, eq(admins.id, sessions.adminId))
    .where(and(eq(sessions.tokenHash, sha(token)), gt(sessions.expiresAt, new Date()))).limit(1);
  return row ?? null;
});

/** Call this first in every admin page and every admin action */
export async function requireAdmin() {
  return (await currentAdmin()) ?? redirect('/admin/login');
}

/** Returns false once the same visitor has done something too many times */
export async function allow(action: string, limit: number, minutes: number) {
  const h = await headers(), ip = (process.env.SITE_ID ? h.get('x-nf-client-connection-ip') : null) ?? h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
  const key = `${action}:${sha(ip).slice(0, 24)}`, resetAt = new Date(Date.now() + minutes * 6e4), db = await getDb();
  await db.delete(rateLimits).where(lt(rateLimits.resetAt, new Date()));
  const [r] = await db.insert(rateLimits).values({ key, resetAt }).onConflictDoUpdate({ target: rateLimits.key, set: { count: sql`${rateLimits.count} + 1` } }).returning();
  return r.count <= limit;
}
