import type { Metadata } from 'next';
import { callTurn } from '@/app/call-action';
import { Cubes } from '@/components/Cubes';
import { CallPanel } from '@/components/call/CallPanel';
import { Rise } from '@/components/fx';
import { modelIsOn } from '@/lib/call/model';
import { HELLO } from '@/lib/call/brain';
import { getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'Call Shruti', description: 'Speak with Shruti, our virtual assistant, in English or Hindi. She can book a call, take a message, check your website and show our work.', alternates: { canonical: '/call' } };
export default async function Call() {
  const { brand } = await getSettings();
  return <section data-light="violet" className="relative overflow-hidden pt-28 pb-24 sm:pt-32"><div className="absolute inset-0 bg-[radial-gradient(60%_640px_at_26%_420px,var(--g1),transparent)]" /><Cubes set="c" /><div className="wrap relative"><div className="mb-8 grid items-end gap-x-10 gap-y-4 lg:grid-cols-[1.5fr_1fr]"><Rise as="h1" text="Call *Shruti*. She gets it done" now className="h-lg text-[clamp(2.2rem,4.4vw,4.1rem)]!" /><p className="lead">Speak in English or Hindi. She books calls, takes messages, checks websites and shows our work.</p></div><CallPanel hello={HELLO(brand)} turn={callTurn} openMic={modelIsOn()} /></div></section>;
}
