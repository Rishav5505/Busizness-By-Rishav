import { TESTIMONIALS } from '@/content/site';
import { Rise } from './fx';

/** Real quotes from src/content/site.ts. The section stays hidden until there is at least one. */
export function Testimonials() {
  if (!TESTIMONIALS.length) return null;
  return (
    <section className="border-y border-line"><div className="wrap sec"><Rise text="What clients say" className="h-lg mb-14" />
      <div className="grid gap-5 md:grid-cols-2">{TESTIMONIALS.map((t, i) => <figure key={i} data-flip className="rounded-3xl bg-coal p-8 sm:p-12"><blockquote className="h-md">{t.quote}</blockquote><figcaption className="mt-8 text-soft">{t.name}<br />{t.role}</figcaption></figure>)}</div></div></section>
  );
}
