import type { Metadata } from 'next';
import Link from 'next/link';
import { Ask, PageHead } from '@/components/blocks';
import { STACK } from '@/content/site';
import { getProjects } from '@/lib/data';

export const metadata: Metadata = { title: 'Technologies', description: 'The languages, frameworks and services we use for AI, web, 3D, mobile and cloud work, and the projects where we used them.', alternates: { canonical: '/technologies' } };
export default async function Technologies() {
  const work = await getProjects();
  return (<>
    <PageHead title="Tools we trust in production" text="Next to each tool you can see where we used it, so this list is more than logos." shape="helix" />
    <div className="wrap pb-10">{STACK.map(g => <section key={g.group} className="grid gap-x-[6vw] gap-y-8 border-t border-line py-14 lg:grid-cols-[1fr_1.8fr]"><div><h2 className="h-md">{g.group}</h2><p className="mt-3 max-w-[34ch] text-soft">{g.why}</p></div>
      <ul className="grid gap-x-10 sm:grid-cols-2">{g.items.map(i => { const used = (i.in ?? []).map(k => work.find(p => p.slug === k)).filter(p => p !== undefined); return <li key={i.name} className="border-b border-line py-5"><h3 className="text-[1.3rem] tracking-[-.02em]">{i.name}</h3><p className="mt-1.5 text-soft">{i.use}</p>{used.length > 0 && <p className="mt-1.5 text-soft">Used in {used.map((p, k) => <span key={p.id}>{k > 0 && ', '}<Link href={`/work/${p.slug}`} className="text-ink underline decoration-white/40 underline-offset-4 hover:decoration-white">{p.title}</Link></span>)}</p>}</li>; })}</ul></section>)}</div>
    <Ask title="Already have a stack?" text="Tell us what you run today. We are happy to work inside it." />
  </>);
}
