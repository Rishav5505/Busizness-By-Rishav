import type { Metadata } from 'next';
import Link from 'next/link';
import type { Tone } from '@/content/look';
import { Mix } from '@/components/Mix';
import { Ask, PageHead } from '@/components/blocks';
import { STACK } from '@/content/site';
import { getProjects } from '@/lib/data';

export const metadata: Metadata = { title: 'Technologies', description: 'The languages, frameworks and services we use for AI, web, 3D, mobile and cloud work, and the projects where we used them.', alternates: { canonical: '/technologies' } };
const GROUPS: Tone[] = ['violet', 'blue', 'pink', 'green', 'orange', 'sea'];
export default async function Technologies() {
  const work = await getProjects();
  return (<>
    <PageHead title="The *tools* we work with" text="Each tool shows the project where we used it." shape="helix" tone="green" />
    {STACK.map((g, n) => <section key={g.group} data-light={GROUPS[n % GROUPS.length]} className="border-t border-line bg-[radial-gradient(44%_90%_at_8%_50%,var(--g1),transparent_74%)]"><div className="wrap grid gap-x-[6vw] gap-y-8 py-14 lg:grid-cols-[1fr_1.8fr] lg:py-20"><div className="lg:sticky lg:top-28 lg:self-start"><h2 className="h-lg text-[clamp(1.9rem,3.2vw,3.1rem)]"><Mix>{g.group}</Mix></h2><p className="lead mt-4 max-w-[34ch] text-soft">{g.why}</p></div>
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">{g.items.map(i => { const used = (i.in ?? []).map(k => work.find(p => p.slug === k)).filter(p => p !== undefined); return <li key={i.name} className="rounded-2xl border border-line bg-[linear-gradient(150deg,color-mix(in_oklab,var(--color-blue)_26%,#0d0f14),#0d0f14_62%)] p-6 transition-[border-color,transform] duration-500 ease-glide hover:-translate-y-1 hover:border-sky"><h3 className="text-[1.3rem] tracking-[-.02em]">{i.name}</h3><p className="mt-1.5 text-soft">{i.use}</p>{used.length > 0 && <p className="mt-1.5 text-soft">Used in {used.map((p, k) => <span key={p.id}>{k > 0 && ', '}<Link href={`/work/${p.slug}`} className="text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">{p.title}</Link></span>)}</p>}</li>; })}</ul></div></section>)}
    <Ask tone="sea" title="Already have a *stack?*" text="Tell us what you run today. We are happy to work inside it." />
  </>);
}
