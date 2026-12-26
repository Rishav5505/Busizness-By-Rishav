import { asc } from 'drizzle-orm';
import Link from 'next/link';
import { getDb } from '@/db';
import { projects } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { GithubImport } from '../forms';

export default async function Projects() {
  await requireAdmin();
  const all = await (await getDb()).select().from(projects).orderBy(asc(projects.sort), asc(projects.id));
  return (<>
    <div className="row"><h1>Projects</h1><Link className="btn" href="/admin/projects/new">Add a project</Link></div>
    <GithubImport have={all.map(p => p.repoUrl)} />
    {all.map(p => <article className="item proj" key={p.id} style={{ '--c': p.color } as React.CSSProperties}>{p.image ? <img src={p.image} alt="" /> : <div className="no" />}<div><h3>{p.title} <span className={p.published ? 'pill won' : 'pill'}>{p.published ? 'On the site' : 'Hidden'}</span></h3><p className="soft">{p.kind}{p.isDemo && ', demo'}</p></div><Link className="link" href={`/admin/projects/${p.id}`}>Edit</Link></article>)}
  </>);
}
