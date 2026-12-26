import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { getDb } from '@/db';
import { posts } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { PostForm } from '../../forms';

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (id === 'new') return <PostForm />;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const [p] = await (await getDb()).select().from(posts).where(eq(posts.id, +id)).limit(1);
  if (!p) notFound();
  return <PostForm p={p} />;
}
