import type { Metadata } from 'next';
import { getSettings } from '@/lib/data';
import { Mix } from '@/components/Mix';

export const metadata: Metadata = { title: 'Terms and conditions', description: 'The rules for using this website. Project work is covered by a separate written agreement.', alternates: { canonical: '/terms' } };
export default async function Terms() {
  const { brand, email } = await getSettings();
  return <article className="wrap max-w-[820px]! pt-36 pb-28 sm:pt-52"><h1 className="h-page"><Mix>Terms and conditions</Mix></h1><p className="lead mt-6">Last updated 27 December 2026</p><div className="prose mt-12 max-w-none">
    <h2>What these terms cover</h2><p>These terms are for this website, which is run by {brand}. When we work on a project for you, a separate written agreement covers scope, price, dates, ownership and support. If the two differ, the project agreement applies.</p>
    <h2>Information on this website</h2><p>We keep the content accurate, but it is general information and not a quote or professional advice. A price or date becomes binding only when it is in a signed agreement.</p>
    <h2>Concept demos</h2><p>Projects marked as concept demos show sample businesses, prices and people. Orders and bookings made in a demo are not real and are not sent to anyone.</p>
    <h2>Our content</h2><p>Text, designs and code on this website belong to {brand} or to the people who licensed them to us. Client names and logos belong to their owners. Please ask before you reuse anything.</p>
    <h2>Fair use</h2><p>Do not try to break, overload or gain access to parts of this website that are not public, and do not send unlawful or automated messages through its forms.</p>
    <h2>Links</h2><p>Some links lead to websites that we do not control. Their own terms apply there.</p>
    <h2>Questions</h2><p>{email ? <>Write to <a href={`mailto:${email}`}>{email}</a>.</> : <>Use the <a href="/contact">contact page</a>.</>}</p>
  </div></article>;
}
