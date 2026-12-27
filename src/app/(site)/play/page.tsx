import type { Metadata } from 'next';
import { Ask } from '@/components/blocks';
import { Rise } from '@/components/fx';
import { WriteBlocks } from '@/components/WriteBlocks';

export const metadata: Metadata = { title: 'Write your name in 3D', description: 'Type your name or your brand and 1,400 metal blocks spell it. Change the light, pick a model and save the picture.', alternates: { canonical: '/play' } };
export default function Play() {
  return (<><section className="relative overflow-hidden pt-32 pb-24 sm:pt-40"><div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_44%,var(--g1),transparent_76%)]" /><div className="wrap relative text-center"><Rise as="h1" text="Write your *name* in 3D" now className="h-lg" /><p className="lead mx-auto mt-4">Then push the blocks around. A click sends them flying.</p></div><WriteBlocks full /></section><Ask title="Want this for *your* brand?" text="A logo, a product or a whole shop can move like this. Tell us what you have in mind." /></>);
}
