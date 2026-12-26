import type { Metadata } from 'next';
import { PageHead } from '@/components/blocks';
import { CareerForm } from '@/components/Forms';
import { Rise } from '@/components/fx';
import { JOBS } from '@/content/site';

export const metadata: Metadata = { title: 'Careers', description: 'Work with a small team on AI, software and interactive 3D. See open roles or send your work.', alternates: { canonical: '/careers' } };
export default function Careers() {
  return (<>
    <PageHead title="Build things people use" text="A small team means your work reaches real users in weeks, and your name is on it." shape="network" />
    <section className="wrap pb-24"><h2 className="h-lg mb-10">Open roles</h2>{JOBS.length ? <ul>{JOBS.map(j => <li key={j.title} className="grid gap-3 border-t border-line py-8 last:border-b lg:grid-cols-[1fr_1.4fr]"><div><h3 className="h-md">{j.title}</h3><p className="mt-1 text-soft">{j.type}, {j.place}</p></div><p className="text-soft">{j.text}</p></li>)}</ul> : <p className="lead border-t border-line pt-8">There is no open role today. If your work is good, write anyway. We keep it and get in touch when a project fits.</p>}</section>
    <section className="bg-coal"><div className="wrap sec grid gap-14 lg:grid-cols-[1fr_1.2fr]"><div><Rise text="Show us your work" className="h-lg max-w-[9ch]" /><p className="lead mt-6">A link to something you built tells us more than a long CV.</p></div><CareerForm /></div></section>
  </>);
}
