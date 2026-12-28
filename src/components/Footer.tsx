import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { TAGLINE } from '@/content/site';
import type { Settings } from '@/lib/data';
import { waLink } from '@/lib/util';
import { Cubes } from './Cubes';
import { Subscribe } from './Forms';
import { Mix, Steps } from './Mix';
import { LightSwitch } from './LightSwitch';

const COLS = [['Company', [['/about', 'About'], ['/careers', 'Careers'], ['/blog', 'Blog'], ['/contact', 'Contact']]], ['What we do', [['/services', 'Services'], ['/solutions', 'Solutions'], ['/work', 'Work'], ['/technologies', 'Technologies']]], ['Free tools', [['/check', 'Website check'], ['/#planner', 'Project planner'], ['/call', 'Call Shruti'], ['/play', 'Your name in 3D']]]] as const;
export function Footer({ s }: { s: Settings }) {
  const reach = [s.email && [`mailto:${s.email}`, s.email], s.phone && [`tel:${s.phone.replace(/[^\d+]/g, '')}`, s.phone], s.whatsapp && [waLink(s.whatsapp, `Hello ${s.brand}, I would like to talk about a project.`), 'WhatsApp'], s.linkedin && [s.linkedin, 'LinkedIn'], s.github && [s.github, 'GitHub'], s.instagram && [s.instagram, 'Instagram']].filter(Boolean) as [string, string][];
  return (
    <footer className="flood mt-[clamp(70px,11vw,170px)] pt-14 sm:pt-20"><Steps className="text-blue" /><Cubes set="d" className="cubes-pale max-lg:hidden" />
      <div className="wrap relative grid gap-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr_.9fr]">
        <div><p className="h-md mb-8 max-w-[14ch]">{TAGLINE}</p><Subscribe /><div className="mt-6 flex flex-wrap items-center gap-3 text-soft">Change the light<LightSwitch /></div></div>
        {COLS.map(([t, l]) => <nav key={t} aria-label={t}><h2 className="mb-3 text-[1rem] tracking-normal text-soft">{t}</h2><ul>{l.map(([h, n]) => <li key={h}><Link href={h} className="big caps inline-flex min-h-11 items-center text-[1.45rem] leading-none! underline-offset-4 hover:underline">{n}</Link></li>)}</ul></nav>)}
        <div><h2 className="mb-3 text-[1rem] tracking-normal text-soft">Reach us</h2><ul>{reach.map(([h, n]) => <li key={h}><a href={h} className="inline-flex min-h-11 items-center gap-1.5 break-all underline-offset-4 hover:underline">{n}{h.startsWith('https') && <ArrowUpRight className="size-4 text-soft" aria-hidden="true" />}</a></li>)}{!reach.length && <li><Link href="/contact" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Send a message</Link></li>}</ul>{s.address && <p className="mt-3 text-soft">{s.address}</p>}</div>
      </div>
      <div className="wrap mt-16 flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-line pt-6 text-[.97rem] text-soft"><p>© {new Date().getFullYear()} {s.brand}</p><p className="flex gap-6"><Link href="/privacy" className="hover:text-ink">Privacy</Link><Link href="/terms" className="hover:text-ink">Terms</Link></p></div>
      <div className="mt-4 overflow-hidden"><p data-up aria-hidden="true" className="big caps pb-[.06em] text-center whitespace-nowrap select-none [&_.alt]:text-white" style={{ fontSize: `${Math.min(16, 158 / s.brand.length)}vw` }}><Mix>{s.brand}</Mix></p></div>
    </footer>
  );
}
