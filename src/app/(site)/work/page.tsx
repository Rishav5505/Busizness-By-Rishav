import type { Metadata } from 'next';
import Link from 'next/link';
import { Shots } from '@/components/Shots';
import { getProjects } from '@/lib/data';
import { inkOn } from '@/lib/util';

export const metadata: Metadata = { title: 'Work', description: 'Working websites and software for institutes, rentals, travel, shops, restaurants and clinics.' };
export default async function Work() {
  const work = await getProjects();
  return (<>
    <section className="top"><div className="wrap"><h1>Open any door</h1><p className="lead">Projects first, then the demos we made to show what is possible. Demos are marked, and their names and prices are samples.</p></div></section>
    <section className="wrap sec list">{work.map((p, i) => <Link key={p.id} href={`/work/${p.slug}`}><div className="pic" style={{ '--c': p.color, '--i': inkOn(p.color) } as React.CSSProperties}><Shots p={p} eager={i < 2} /></div><h2>{p.title}</h2><p className="soft">{p.kind}{p.isDemo ? ', demo' : ''}</p></Link>)}{!work.length && <p className="lead">New work is on its way.</p>}</section>
  </>);
}
