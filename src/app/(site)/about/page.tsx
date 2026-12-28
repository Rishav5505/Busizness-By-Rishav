import type { Metadata } from 'next';
import { Ask, PageHead } from '@/components/blocks';
import { Rise } from '@/components/fx';
import { VALUES } from '@/content/site';
import { getSettings } from '@/lib/data';
import { Steps } from '@/components/Mix';

export const metadata: Metadata = { title: 'About us', description: 'A small engineering team that builds AI, software and interactive 3D for growing companies.', alternates: { canonical: '/about' } };
export default async function About() {
  const { brand } = await getSettings();
  return (<>
    <PageHead title="A small team that cares" text={`${brand} is a small team in India. We build AI, software and interactive 3D for startups and growing companies, at home and abroad.`} shape="core" tone="orange" />
    <section className="wrap sec grid gap-x-[6vw] gap-y-10 lg:grid-cols-[1fr_1.4fr]"><Rise text="*Why* we work this way" className="h-lg max-w-[9ch]" /><div className="grid gap-7 text-[clamp(1.2rem,1.9vw,1.65rem)] leading-snug tracking-[-.015em]"><p>Good software often fails for a simple reason: the people who design it, the people who code it and the people who use it never meet.</p><p className="text-soft">Here, whoever talks to you also builds the product. We learn how your day works, show something you can click early, and change it while changes are still cheap.</p><p className="text-soft">Our work so far covers a coaching institute with four kinds of users, a bike rental service, a plant shop with a 3D studio and a travel company in the Himalayas. You can open all of them from the work page.</p></div></section>
    <section className="paper mt-[clamp(70px,11vw,170px)] pb-[clamp(70px,11vw,170px)]"><Steps className="text-night" /><div className="wrap sec"><Rise text="Four *promises*" className="h-lg mb-14" /><dl className="grid sm:grid-cols-2 sm:gap-x-[6vw]">{VALUES.map(([t, d]) => <div key={t} data-flip className="border-t border-line py-9"><dt className="h-md">{t}</dt><dd className="mt-3 max-w-[46ch] text-soft">{d}</dd></div>)}</dl></div><Steps className="-bottom-px! text-[#07080b]" /></section>
    <Ask tone="pink" title="Shall we meet?" />
  </>);
}
