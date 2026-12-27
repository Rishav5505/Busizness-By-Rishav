import { TESTIMONIALS } from '@/content/site';
import { Rise } from './fx';

/** Reviews that clients wrote in their room and you approved, plus any in src/content/site.ts. Hidden until there is at least one. */
export function Testimonials({ reviews }: { reviews: { quote: string; name: string; role: string }[] }) {
  const all = [...TESTIMONIALS, ...reviews]; if (!all.length) return null;
  return (
    <section className="border-y border-line"><div className="wrap sec"><Rise text="What clients say" className="h-lg mb-14" />
      <div className="grid gap-5 md:grid-cols-2">{all.map((t, i) => <figure key={i} data-flip className="rounded-3xl bg-coal p-8 sm:p-12"><blockquote className="h-md">{t.quote}</blockquote><figcaption className="mt-8 text-soft">{t.name}<br />{t.role}</figcaption></figure>)}</div></div></section>
  );
}
