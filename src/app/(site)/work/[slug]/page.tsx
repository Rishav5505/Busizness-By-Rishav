import { ArrowUpRight, Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoFrame } from '@/components/DemoFrame';
import { Rise } from '@/components/fx';
import { INSIDE, SAMPLE } from '@/content/inside';
import { Portals } from '@/components/Portals';
import { SaveButton } from '@/components/Saved';
import { Shots } from '@/components/Shots';
import { Button } from '@/components/ui/button';
import { getProject, getProjects } from '@/lib/data';
import { Mix } from '@/components/Mix';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? { title: `${p.title}: case study`, description: p.summary, alternates: { canonical: `/work/${p.slug}` }, ...(p.image && { openGraph: { title: p.title, description: p.summary, images: [{ url: p.image, alt: `${p.title} website` }] } }) } : {};
}
export default async function CaseStudy({ params }: Props) {
  const p = await getProject((await params).slug); if (!p) notFound();
  const all = await getProjects(), next = all[(all.findIndex(x => x.id === p.id) + 1) % all.length], own = p.liveUrl.startsWith('/'), framed = /^https:\/\/[\w-]+\.vercel\.app\/?$/.test(p.liveUrl);
  return (<article>
    <section className="relative overflow-hidden pt-36 sm:pt-48" style={{ '--c': p.color } as React.CSSProperties}><div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_100%,color-mix(in_oklab,var(--c)_60%,#07080b),transparent_78%)]" /><div className="wrap relative"><Rise as="h1" now text={p.title} className="h-page" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end"><p className="lead max-w-[38ch] text-ink/90">{p.summary}</p><div className="flex flex-wrap gap-3 lg:justify-end">{p.liveUrl && (own ? <Button asChild><a href="#demo">Try the demo</a></Button> : <Button asChild><a href={p.liveUrl} target="_blank" rel="noopener">Visit the website<ArrowUpRight aria-hidden="true" /></a></Button>)}{framed && <Button asChild variant="line"><a href="#demo">Try it here</a></Button>}{p.repoUrl && <Button asChild variant="line"><a href={p.repoUrl} target="_blank" rel="noopener">Code on GitHub</a></Button>}<SaveButton slug={p.slug} title={p.title} wide /></div></div>
      <div className="mt-14 pb-20 sm:mt-20"><Shots p={p} eager /></div></div></section>
    <section className="wrap grid gap-x-[7vw] gap-y-14 py-20 lg:grid-cols-[1.6fr_1fr] lg:py-32">
      <div className="grid gap-14">{p.challenge && <div><h2 className="h-lg mb-5"><Mix>The problem</Mix></h2><p className="lead max-w-[56ch]">{p.challenge}</p></div>}{p.approach && <div><h2 className="h-lg mb-5"><Mix>What we built</Mix></h2><p className="lead max-w-[56ch]">{p.approach}</p></div>}
        {!p.isDemo && <div className="rounded-3xl border border-dashed border-ink/30 p-7"><h2 className="h-md mb-2">Results</h2><p className="text-soft">Placeholder. We add numbers here once they have been measured and the owner has approved them.</p></div>}{p.isDemo && <p className="text-soft">This is a concept demo. The business, its prices and its people are samples.</p>}{SAMPLE.has(p.slug) && <p className="text-soft">Screens from behind the login show sample names and numbers.</p>}</div>
      <div className="grid content-start gap-10"><div><h2 className="mb-4 text-[1rem] tracking-normal text-soft">Type</h2><p className="text-[1.2rem]">{p.kind}{p.isDemo && ', concept demo'}</p></div>{p.features.length > 0 && <div><h2 className="mb-4 text-[1rem] tracking-normal text-soft">What it does</h2><ul className="grid gap-3">{p.features.map(f => <li key={f} className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sky" />{f}</li>)}</ul></div>}{p.stack.length > 0 && <div><h2 className="mb-4 text-[1rem] tracking-normal text-soft">Built with</h2><ul className="flex flex-wrap gap-2">{p.stack.map(f => <li key={f} className="rounded-xl border border-line px-4 py-2">{f}</li>)}</ul></div>}</div>
    </section>
    {INSIDE[p.slug] && <Portals slug={p.slug} />}{own && <DemoFrame src={p.liveUrl} title={p.title} />}{framed && <DemoFrame src={p.liveUrl} title={p.title} poster={p.image || undefined} />}
    {next && next.id !== p.id && <Link href={`/work/${next.slug}`} className="group relative block overflow-hidden border-t border-line" style={{ '--c': next.color } as React.CSSProperties}><div className="absolute inset-0 bg-[radial-gradient(60%_100%_at_50%_120%,color-mix(in_oklab,var(--c)_70%,#07080b),transparent_78%)] opacity-60 transition-opacity duration-700 group-hover:opacity-100" /><div className="wrap relative flex items-end justify-between gap-6 py-24"><div><p className="text-soft">Next project</p><h2 className="h-page mt-2">{next.title}</h2></div><ArrowUpRight aria-hidden="true" className="size-12 transition-transform duration-500 ease-glide group-hover:translate-x-2 group-hover:-translate-y-2" /></div></Link>}
  </article>);
}
