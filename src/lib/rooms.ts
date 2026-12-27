import 'server-only';
import { randomBytes } from 'node:crypto';
import { and, asc, desc, eq, ne } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import { getDb } from '@/db';
import { quotes, reviews, roomPosts, rooms } from '@/db/schema';

export const newToken = () => randomBytes(16).toString('base64url');
const good = (t: string) => /^[\w-]{22}$/.test(t);

/** Everything a client sees in their room. Drafts and private fields stay out. */
export async function getRoom(token: string) {
  if (!good(token)) return null;
  const db = await getDb(), [room] = await db.select().from(rooms).where(and(eq(rooms.token, token), eq(rooms.open, true))).limit(1);
  if (!room) return null;
  const [posts, offers, [review]] = await Promise.all([
    db.select().from(roomPosts).where(eq(roomPosts.roomId, room.id)).orderBy(desc(roomPosts.createdAt)).limit(200),
    db.select().from(quotes).where(and(eq(quotes.roomId, room.id), ne(quotes.status, 'draft'))).orderBy(asc(quotes.id)),
    db.select().from(reviews).where(eq(reviews.roomId, room.id))]);
  return { room, posts, quotes: offers, reviewed: Boolean(review) };
}
export async function getQuote(token: string) {
  if (!good(token)) return null;
  const [q] = await (await getDb()).select({ quote: quotes, client: rooms.client, room: rooms.token }).from(quotes).innerJoin(rooms, eq(rooms.id, quotes.roomId)).where(and(eq(quotes.token, token), ne(quotes.status, 'draft'), eq(rooms.open, true))).limit(1);
  return q ?? null;
}
export const getReviews = unstable_cache(async () => (await getDb()).select({ quote: reviews.quote, name: reviews.name, role: reviews.role }).from(reviews).where(eq(reviews.approved, true)).orderBy(desc(reviews.id)).limit(8), ['reviews'], { tags: ['reviews'] });
