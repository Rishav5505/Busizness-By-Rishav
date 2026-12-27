import type { Metadata } from 'next';
import { NewsletterChoice } from '@/components/Forms';
import { Mix } from '@/components/Mix';

export const metadata: Metadata = { title: 'Newsletter', robots: { index: false } };
export default async function Newsletter({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = '' } = await searchParams;
  return <section className="wrap min-h-[80svh] pt-36 pb-24 sm:pt-52"><h1 className="h-page mb-10"><Mix>Your subscription</Mix></h1><NewsletterChoice token={String(token)} /></section>;
}
