'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const LINKS = [['/work', 'Work'], ['/#plans', 'Prices'], ['/#how', 'How it works'], ['/about', 'About']];
export const Mark = () => <svg viewBox="0 0 34 34" aria-hidden="true"><path d="M2 2h30v30H2z" fill="#1438d4" /><path d="M2 8h30M2 14h30M2 20h30" stroke="#0b1f86" strokeWidth="2" /><path d="M2 22h30v10H2z" fill="#ff4a2e" /></svg>;

export function Header({ brand }: { brand: string }) {
  const [open, setOpen] = useState(false), path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="head"><div className="in">
      <Link className="logo" href="/"><Mark />{brand}</Link>
      <nav id="nav" className={open ? 'open' : ''} aria-label="Main">{LINKS.map(([h, t]) => <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={path.startsWith(h) ? 'page' : undefined}>{t}</Link>)}</nav>
      <Link className="btn" href="/contact">Get a website</Link>
      <button className="burger" aria-expanded={open} aria-controls="nav" aria-label="Menu" onClick={() => setOpen(!open)}><svg width="28" height="28" viewBox="0 0 28 28" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d={open ? 'M5 5l18 18M23 5 5 23' : 'M3 7h22M3 14h22M3 21h22'} /></svg></button>
    </div></header>
  );
}
