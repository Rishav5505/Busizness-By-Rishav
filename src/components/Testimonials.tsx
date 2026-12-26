import { TESTIMONIALS } from '@/content/site';
import { Rise } from './fx';

/** Real quotes from src/content/site.ts. Until there are some, the section says openly that it is a placeholder. */
export function Testimonials() {
  const real = TESTIMONIALS.length > 0, list = real ? TESTIMONIALS : [{ quote: 'A client describes the problem they had before the project.', name: 'Client name', role: 'Role, company' }, { quote: 'A client describes what changed after launch, in their own words.', name: 'Client name', role: 'Role, company' }];
  return (
    <section className="border-y border-line"><div className="wrap sec"><div className="split mb-14"><Rise text="In our clients’ words" className="h-lg" />{!real && <p className="lead">Placeholder. We publish quotes only with a client’s written permission, so this space waits for real ones.</p>}</div>
      <div className="grid gap-5 md:grid-cols-2">{list.map((t, i) => <figure key={i} className={real ? 'rounded-3xl bg-coal p-8 sm:p-12' : 'rounded-3xl border border-dashed border-white/30 p-8 sm:p-12'}><blockquote className={`h-md ${real ? '' : 'text-soft'}`}>{t.quote}</blockquote><figcaption className="mt-8 text-soft">{t.name}<br />{t.role}</figcaption></figure>)}</div></div></section>
  );
}
