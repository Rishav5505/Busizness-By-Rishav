import { desc } from 'drizzle-orm';
import Link from 'next/link';
import { getDb } from '@/db';
import { posts } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';

export default async function Blog() {
  await requireAdmin();
  const all = await (await getDb()).select().from(posts).orderBy(desc(posts.publishedAt));
  return (<><div className="row"><h1>Blog</h1><Link className="btn" href="/admin/blog/new">Write an article</Link></div>
    {all.map(p => <article className="item row" key={p.id}><div><h3>{p.title} <span className={p.published ? 'pill won' : 'pill'}>{p.published ? 'On the site' : 'Draft'}</span></h3><p className="soft">{p.publishedAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' })}{p.topic && `. ${p.topic}`}</p></div><Link className="link" href={`/admin/blog/${p.id}`}>Edit</Link></article>)}
    {!all.length && <div className="item"><p>No articles yet.</p></div>}</>);
}
