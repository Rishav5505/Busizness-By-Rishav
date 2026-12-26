import type { Metadata } from 'next';
import { EnquiryForm } from '@/components/EnquiryForm';
import { getPlans, getProjects, getSettings } from '@/lib/data';
import { waLink } from '@/lib/util';

export const metadata: Metadata = { title: 'Get a website', description: 'Tell us about your business and we will call you back.' };
export default async function Contact({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [q, s, work, plans] = await Promise.all([searchParams, getSettings(), getProjects(), getPlans()]);
  const kinds = [...new Set(work.map(p => p.kind))], names = plans.map(p => p.name), pick = (v: unknown, from: string[]) => from.find(x => x === v) ?? '';
  return (
    <section className="enq"><div className="wrap ask" style={{ paddingBlock: 'clamp(40px, 7vw, 100px)' }}>
      <div><h1 style={{ fontSize: 'clamp(3.2rem, 8vw, 7rem)' }}>Tell us about your shop</h1><p className="lead" style={{ margin: '18px 0 28px' }}>We read every enquiry ourselves and call you back.</p>
        {s.whatsapp && <a className="btn" href={waLink(s.whatsapp, `Hello ${s.brand}, I want a website.`)}>Message on WhatsApp</a>}{s.phone && <p style={{ marginTop: 18 }}><strong>Phone</strong><br />{s.phone}</p>}{s.email && <p style={{ marginTop: 10 }}><strong>Email</strong><br />{s.email}</p>}</div>
      <EnquiryForm kinds={kinds} plans={names} need={pick(q.need, kinds)} plan={pick(q.plan, names)} />
    </div></section>
  );
}
