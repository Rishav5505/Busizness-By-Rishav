import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { Booking, ProjectForm } from '@/components/Forms';
import { PageHead } from '@/components/blocks';
import { Button } from '@/components/ui/button';
import { SERVICES } from '@/content/site';
import { getOpenDays, getSettings } from '@/lib/data';
import { waLink } from '@/lib/util';
import { Mix, Steps } from '@/components/Mix';

export const metadata: Metadata = { title: 'Contact', description: 'Start a project or book a 30-minute call. Call times show in your own time zone.', alternates: { canonical: '/contact' } };
export default async function Contact({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [q, s, days] = await Promise.all([searchParams, getSettings(), getOpenDays()]), plan = typeof q.plan === 'string' ? q.plan.slice(0, 1500) : '', need = SERVICES.find(x => x.title === q.need)?.title ?? '';
  const ways = [s.email && [Mail, `mailto:${s.email}`, s.email], s.whatsapp && [MessageCircle, waLink(s.whatsapp, `Hello ${s.brand}, I would like to talk about a project.`), 'WhatsApp'], s.phone && [Phone, `tel:${s.phone.replace(/[^\d+]/g, '')}`, s.phone]].filter(Boolean) as [typeof Mail, string, string][];
  return (<>
    <PageHead title="Tell us about your project" shape="letter" tone="blue" text="Write a few lines or book a call. The people who build it will answer you.">{ways.length > 0 && <ul className="flex flex-wrap gap-3">{ways.map(([I, h, t]) => <li key={h}><Button asChild variant="line" size="md"><a href={h}><I aria-hidden="true" />{t}</a></Button></li>)}</ul>}</PageHead>
    <section className="wrap grid gap-14 pb-28 lg:grid-cols-[1fr_1.7fr]" id="project"><h2 className="h-lg max-w-[8ch]"><Mix>Your project</Mix></h2><ProjectForm need={need} message={plan} /></section>
    <section className="paper mt-[clamp(70px,11vw,170px)]" id="call"><Steps className="text-night" /><div className="wrap grid gap-14 py-28 lg:grid-cols-[1fr_1.7fr]"><div><h2 className="h-lg max-w-[8ch]"><Mix>Book a call</Mix></h2><p className="lead mt-6">Thirty minutes, no slides. Bring the problem and we will bring questions.</p></div>{s.booking ? <div><Button asChild><a href={s.booking} target="_blank" rel="noopener">Choose a time<ArrowUpRight aria-hidden="true" /></a></Button></div> : <Booking days={days} />}</div></section>
  </>);
}
