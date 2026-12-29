'use client';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { NAV } from '@/content/site';
import { cn } from '@/lib/cn';
import { Magnetic } from './fx';
import { Lockup, Logo } from './Logo';
import { Button } from './ui/button';

const GLIDE = [.2, .7, .1, 1] as const;
export function Header({ brand }: { brand: string }) {
  const [open, setOpen] = useState(false), [hide, setHide] = useState(false), [hover, setHover] = useState<string | null>(null), path = usePathname(), btn = useRef<HTMLButtonElement>(null), on = (h: string) => path === h || path.startsWith(h + '/');
  useEffect(() => { let y = scrollY; const f = () => { if (Math.abs(scrollY - y) < 6) return; setHide(scrollY > y && scrollY > 300); y = scrollY; }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) { setOpen(false); btn.current?.focus(); } }; addEventListener('keydown', k); return () => { document.body.style.overflow = ''; removeEventListener('keydown', k); }; }, [open]);
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 pt-3 transition-transform duration-500 ease-glide focus-within:translate-y-0 sm:pt-5', hide && !open && '-translate-y-full')}>
      <div className="wrap"><div className="glass relative z-10 flex h-16 items-center gap-2 rounded-xl pr-2 pl-5">
        <Link href="/" aria-label={`${brand}, home page`} className="mr-auto flex min-h-11 items-center gap-3 whitespace-nowrap" onClick={() => setOpen(false)}><Logo className="size-8 shrink-0" /><Lockup brand={brand} /></Link>
        <nav aria-label="Main" className="hidden lg:block" onPointerLeave={() => setHover(null)}><ul className="flex">{NAV.map(([h, t]) => <li key={h} className="relative">{(hover ?? NAV.find(([x]) => on(x))?.[0]) === h && <motion.span layoutId="pill" className="absolute inset-0 rounded-xl bg-ink/10" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}<Link href={h} aria-current={on(h) ? 'page' : undefined} onPointerEnter={() => setHover(h)} className="relative flex min-h-11 items-center px-4 text-[.98rem] text-ink/85 hover:text-ink">{t}</Link></li>)}</ul></nav>
        {path !== '/call' && <Button asChild size="md" variant="light" className="ml-2 max-xl:size-12 max-xl:px-0 xl:px-5"><Link href={path === '/' ? '/#shruti' : '/call'} aria-label="Call Shruti" title="Call Shruti" data-light="violet" onClick={() => setOpen(false)}><Phone aria-hidden="true" /><span className="max-xl:hidden">Call Shruti</span></Link></Button>}
        <span className="max-sm:hidden"><Magnetic><Button asChild size="md" className="ml-2 px-5"><Link href="/contact" onClick={() => setOpen(false)}>Start a project</Link></Button></Magnetic></span>
        <button ref={btn} type="button" className="grid size-12 place-items-center rounded-xl bg-ink/10 lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div></div>
      <AnimatePresence>{open && <motion.nav id="menu" aria-label="Menu" className="absolute inset-x-0 top-0 flex h-svh flex-col overflow-y-auto bg-night px-5 pt-28 pb-10 lg:hidden" initial={{ clipPath: 'inset(0 0 100%)' }} animate={{ clipPath: 'inset(0 0 0%)' }} exit={{ clipPath: 'inset(0 0 100%)' }} transition={{ duration: .55, ease: GLIDE }}><ul className="mt-auto">{[...NAV, ['/call', 'Call Shruti'], ['/careers', 'Careers'], ['/contact', 'Contact']].map(([h, t], i) => <motion.li key={h} className="border-b border-line" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .12 + i * .04, duration: .5, ease: GLIDE }}><Link href={h} onClick={() => setOpen(false)} className="flex items-center justify-between py-3.5 text-[1.75rem] big tracking-[-.025em]">{t}<ArrowUpRight className="text-soft" aria-hidden="true" /></Link></motion.li>)}</ul></motion.nav>}</AnimatePresence>
    </header>
  );
}
