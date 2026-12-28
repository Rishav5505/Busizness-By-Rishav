import type { Metadata } from 'next';
import { Ask, PageHead, ProjectCard } from '@/components/blocks';
import { Finder } from '@/components/Finder';
import { getProjects } from '@/lib/data';
import { Mix, Steps } from '@/components/Mix';

export const metadata: Metadata = { title: 'Work and case studies', description: 'Live projects and working concept demos: an institute system, online therapy, water delivery, HR, bike rental, travel, 3D shops and more.', alternates: { canonical: '/work' } };
export default async function Work() {
  const work = await getProjects(), real = work.filter(p => !p.isDemo), demos = work.filter(p => p.isDemo);
  return (<>
    <PageHead title="Projects you can open" shape="gem" tone="pink" text="Do not take our word for it. Look inside, try the live ones and save what you like." />
    <Finder work={work}>{real.length > 0 && <section className="wrap pb-24"><h2 className="sr-only">Projects</h2><div className="grid gap-x-6 gap-y-14 md:grid-cols-2">{real.map((p, i) => <div key={p.id} className={i === 0 ? 'md:col-span-2' : ''}><ProjectCard p={p} eager={i < 2} /></div>)}</div></section>}
    {demos.length > 0 && <section className="paper mt-[clamp(70px,11vw,170px)] pb-[clamp(70px,11vw,170px)]"><Steps className="text-night" /><div className="wrap py-24"><div className="split mb-14"><h2 className="h-lg"><Mix>Concept demos</Mix></h2><p className="lead">We made these to show what is possible. The shops, prices and people in them are samples.</p></div><div className="grid gap-x-6 gap-y-14 md:grid-cols-2">{demos.map(p => <ProjectCard key={p.id} p={p} />)}</div></div><Steps className="-bottom-px! text-[#07080b]" /></section>}</Finder>
    {!work.length && <p className="wrap lead pb-24">New work is on its way.</p>}<Ask tone="violet" />
  </>);
}
