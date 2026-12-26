import { Footer } from '@/components/Footer';
import { Curtain } from '@/components/fx';
import { Header } from '@/components/Header';
import { Smooth } from '@/components/Smooth';
import { getSettings } from '@/lib/data';
import { ldJson, siteUrl } from '@/lib/util';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings(), url = siteUrl(), same = [s.linkedin, s.github, s.instagram].filter(Boolean);
  return (
    <div className="grain">
      <a href="#main" className="fixed top-3 left-3 z-[80] -translate-y-24 rounded-full bg-ink px-5 py-3 text-night focus:translate-y-0">Skip to content</a>
      <Header brand={s.brand} />
      <main id="main">{children}</main>
      <Footer s={s} /><Smooth /><Curtain />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': `${url}/#org`, name: s.brand, url, logo: `${url}/icon.svg`, ...(s.email && { email: s.email }), ...(s.phone && { telephone: s.phone }), ...(s.address && { address: s.address }), ...(same.length && { sameAs: same }) }, { '@type': 'WebSite', name: s.brand, url, publisher: { '@id': `${url}/#org` } }] }) }} />
    </div>
  );
}
