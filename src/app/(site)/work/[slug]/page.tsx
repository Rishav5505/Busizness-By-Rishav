import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoFrame } from '@/components/DemoFrame';
import { Portals } from '@/components/Portals';
import { Shots } from '@/components/Shots';
import { getProject, getProjects } from '@/lib/data';
import { inkOn } from '@/lib/util';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? { title: p.title, description: p.summary, ...(p.image && { openGraph: { images: [p.image] } }) } : {};
}
export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug); if (!p) notFound();
  const all = await getProjects(), next = all[(all.findIndex(x => x.id === p.id) + 1) % all.length], own = p.liveUrl.startsWith('/');
  return (<div style={{ '--c': p.color, '--i': inkOn(p.color) } as React.CSSProperties}>
    <section className="top"><div className="wrap"><h1>{p.title}</h1><p className="lead">{p.summary}</p><div className="acts" style={{ marginTop: 28 }}>{p.liveUrl && (own ? <a className="btn white" href="#demo">Use the demo</a> : <a className="btn white" href={p.liveUrl} target="_blank" rel="noopener">Visit the website</a>)}<Link className="btn line" href={`/contact?need=${encodeURIComponent(p.kind)}`}>I want one like this</Link></div></div></section>
    {own ? <DemoFrame src={p.liveUrl} title={p.title} /> : <section className="wrap" style={{ paddingTop: 48 }}><Shots p={p} eager /></section>}
    <section className="wrap sec facts"><div><h2>What it does</h2></div><div><ul>{p.features.map(f => <li key={f}>{f}</li>)}</ul>{p.repoUrl && <a className="link" href={p.repoUrl} target="_blank" rel="noopener">See the code on GitHub</a>}{p.isDemo && <p className="soft" style={{ marginTop: 16 }}>This is a demo we made to show what is possible. The shop, its prices and its people are samples.</p>}</div></section>
    {p.slug === 'oasis' && <Portals />}
    {next && next.id !== p.id && <Link href={`/work/${next.slug}`} style={{ display: 'block', background: next.color, color: inkOn(next.color), textDecoration: 'none' }}><div className="wrap sec"><p className="lead">Next door</p><h2>{next.title}</h2></div></Link>}
  </div>);
}
