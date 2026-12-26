import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { media } from '@/db/schema';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response('Not found', { status: 404 });
  const [m] = await (await getDb()).select().from(media).where(eq(media.id, id)).limit(1);
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(Buffer.from(m.data, 'base64')), { headers: { 'Content-Type': m.mime, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
