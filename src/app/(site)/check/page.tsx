import type { Metadata } from 'next';
import { Checkup } from '@/components/Checkup';
import { Cubes } from '@/components/Cubes';
import { Rise } from '@/components/fx';

export const metadata: Metadata = { title: 'Free website check', description: 'Type the address of your website and see in seconds what holds it back in Google, on phones, in speed and in safety. Free, without email.', alternates: { canonical: '/check' } };
export default async function CheckPage({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url } = await searchParams;
  return <section data-light="green" className="relative overflow-hidden pt-36 pb-28 sm:pt-48"><div className="absolute inset-0 bg-[radial-gradient(50%_620px_at_80%_260px,var(--g1),transparent)]" /><Cubes set="c" /><div className="wrap relative"><Rise as="h1" text="How good is your *website?*" now className="h-lg max-w-[13ch] print:hidden" /><p className="lead mt-6 mb-10 print:hidden">Fourteen quick checks, explained in plain words.</p><Checkup start={typeof url === 'string' ? url.slice(0, 300) : ''} /></div></section>;
}
