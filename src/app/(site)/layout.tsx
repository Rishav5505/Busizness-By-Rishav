import { Visit } from '@/components/Visit';
import { Ask } from '@/components/Ask';
import { Footer } from '@/components/Footer';
import { Curtain } from '@/components/fx';
import { Header } from '@/components/Header';
import { SavedBar } from '@/components/Saved';
import { Movement } from '@/components/Movement';
import { Smooth } from '@/components/Smooth';
import { getPosts, getProjects, getSettings } from '@/lib/data';
import { ldJson, siteUrl } from '@/lib/util';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, work, posts] = await Promise.all([getSettings(), getProjects(), getPosts()]), more = [...work.map(p => ({ title: p.title, text: p.summary, href: `/work/${p.slug}`, words: p.kind })), ...posts.map(p => ({ title: p.title, text: p.excerpt, href: `/blog/${p.slug}`, words: p.topic }))], url = siteUrl(), same = [s.linkedin, s.github, s.instagram].filter(Boolean);
  return (
    <div className="grain">
      <a href="#main" className="fixed top-3 left-3 z-[80] -translate-y-24 rounded-xl bg-ink px-5 py-3 text-night focus:translate-y-0">Skip to content</a>
      <Header brand={s.brand} />
      <main id="main">{children}</main>
      <Footer s={s} /><Ask more={more} /><SavedBar /><Smooth /><Movement /><Visit /><Curtain />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': `${url}/#org`, name: s.brand, url, logo: `${url}/icon.svg`, ...(s.email && { email: s.email }), ...(s.phone && { telephone: s.phone }), ...(s.address && { address: s.address }), ...(same.length && { sameAs: same }) }, { '@type': 'WebSite', name: s.brand, url, publisher: { '@id': `${url}/#org` } }] }) }} />
    </div>
  );
}
