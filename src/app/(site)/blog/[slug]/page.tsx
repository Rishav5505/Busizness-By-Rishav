import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import { Ask } from '@/components/blocks';
import { getPost, getPosts, getSettings } from '@/lib/data';
import { ldJson, longDate, siteUrl } from '@/lib/util';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  return p ? { title: p.title, description: p.excerpt, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: 'article', title: p.title, description: p.excerpt, publishedTime: p.publishedAt, modifiedTime: p.updatedAt, images: ['/og.jpg'] } } : {};
}
export default async function Article({ params }: Props) {
  const p = await getPost((await params).slug); if (!p) notFound();
  const { brand } = await getSettings(), more = (await getPosts()).filter(x => x.id !== p.id).slice(0, 2), org = { '@type': 'Organization', name: brand };
  return (<><article className="wrap max-w-[820px]! pt-36 pb-24 sm:pt-52"><p className="text-soft"><Link href="/blog" className="underline underline-offset-4">Blog</Link>{p.topic && `, ${p.topic}`}</p><h1 className="mt-5 text-[clamp(2.3rem,5.4vw,4.4rem)]">{p.title}</h1><p className="mt-6 text-soft"><time dateTime={p.publishedAt}>{longDate(p.publishedAt)}</time>, {Math.max(1, Math.round(p.body.split(/\s+/).length / 220))} minute read</p>
    {/* Markdown is rendered without raw HTML, so an article can never inject scripts */}
    <div className="prose mt-12 max-w-none"><Markdown>{p.body}</Markdown></div>
    {more.length > 0 && <aside className="mt-20 border-t border-line pt-10" aria-label="More articles"><h2 className="h-md mb-4">Read next</h2><ul>{more.map(m => <li key={m.id}><Link href={`/blog/${m.slug}`} className="inline-block py-2.5 text-[1.15rem] underline decoration-white/40 underline-offset-4 hover:decoration-white">{m.title}</Link></li>)}</ul></aside>}</article><Ask />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt, datePublished: p.publishedAt, dateModified: p.updatedAt, author: org, publisher: org, mainEntityOfPage: `${siteUrl()}/blog/${p.slug}` }) }} /></>);
}
