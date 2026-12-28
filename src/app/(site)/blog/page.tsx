import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/blocks';
import { getPosts } from '@/lib/data';
import { longDate } from '@/lib/util';

export const metadata: Metadata = { title: 'Blog', description: 'Practical articles on AI assistants, 3D on the web and custom software, written for people who make the decision.', alternates: { canonical: '/blog' } };
export default async function Blog() {
  const posts = await getPosts();
  return (<><PageHead title="Articles in *plain* *words*" shape="book" tone="orange" text="Practical advice before you spend money on software." />
    <section className="wrap pb-32"><h2 className="sr-only">Articles</h2><ul>{posts.map(p => <li key={p.id} className="border-t border-line last:border-b"><Link href={`/blog/${p.slug}`} className="group grid gap-x-12 gap-y-3 py-10 lg:grid-cols-[180px_1.5fr_1fr_auto]"><p className="text-soft">{p.topic}<br /><time dateTime={p.publishedAt}>{longDate(p.publishedAt)}</time></p><h3 className="h-md transition-colors group-hover:text-sky">{p.title}</h3><p className="text-soft">{p.excerpt}</p><ArrowUpRight aria-hidden="true" className="size-7 text-soft max-lg:hidden" /></Link></li>)}</ul>{!posts.length && <p className="lead">The first article is on its way.</p>}</section></>);
}
