import Link from 'next/link';
import { Header } from '@/components/Header';
import { getProjects, getSettings } from '@/lib/data';
import { siteUrl, waLink } from '@/lib/util';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, work] = await Promise.all([getSettings(), getProjects()]);
  const ld = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: s.brand, url: siteUrl(), ...(s.phone && { telephone: s.phone }), ...(s.email && { email: s.email }), ...(s.address && { address: s.address }) };
  return (<>
    <a className="skip" href="#main">Skip to content</a>
    <Header brand={s.brand} />
    <main id="main">{children}</main>
    <footer className="foot"><div className="wrap cols">
      <div><h3>Start here</h3><Link href="/contact">Send an enquiry</Link>{s.whatsapp && <><br /><a href={waLink(s.whatsapp, `Hello ${s.brand}, I want a website.`)}>WhatsApp us</a></>}{s.phone && <><br /><a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a></>}{s.email && <><br /><a href={`mailto:${s.email}`}>{s.email}</a></>}{s.address && <p>{s.address}</p>}</div>
      <div><h3>Work</h3>{work.slice(0, 6).map(p => <div key={p.id}><Link href={`/work/${p.slug}`}>{p.title}</Link></div>)}</div>
      <div><h3>More</h3>{[['/work', 'All work'], ['/#plans', 'Prices'], ['/about', 'About'], ['/privacy', 'Privacy']].map(([h, t]) => <div key={h}><Link href={h}>{t}</Link></div>)}</div>
    </div><div className="huge" aria-hidden="true" style={{ fontSize: `${Math.min(23, 205 / s.brand.length)}vw` }}>{s.brand}</div></footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
  </>);
}
