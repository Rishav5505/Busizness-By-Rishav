import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { getDb } from '@/db';
import { projects } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { ProjectForm } from '../../forms';

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (id === 'new') return <ProjectForm />;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const [p] = await (await getDb()).select().from(projects).where(eq(projects.id, +id)).limit(1);
  if (!p) notFound();
  return <ProjectForm p={p} />;
}
