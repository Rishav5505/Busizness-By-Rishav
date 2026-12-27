'use client';
import { ArrowRight, ArrowUpRight, MessageCircleQuestion, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FAQ, SERVICES, SOLUTIONS } from '@/content/site';
import { search, type Entry } from '@/lib/ask';
import { cn } from '@/lib/cn';
import { Button } from './ui/button';

const TRY = ['How much does it cost?', 'How long will it take?', 'Can you build an AI chatbot?', 'Who owns the code?', 'Show me your work'];
const FIXED: Entry[] = [
  ...FAQ.map(([title, text]) => ({ title, text, href: '/contact' })),
  ...SERVICES.map(s => ({ title: s.title, text: s.text, href: `/services#${s.id}`, words: s.gets.join(' ') })),
  ...SOLUTIONS.map(s => ({ title: s.title, text: s.answer, href: `/solutions#${s.id}`, words: s.parts.join(' ') })),
  { title: 'Our work', text: 'Live projects and concept demos. All of them open in your browser.', href: '/work', words: 'work portfolio projects examples demo show clients' },
  { title: 'Book a call', text: 'Thirty minutes, at a time you pick. Times show in your own time zone.', href: '/contact#call', words: 'call meeting talk schedule' },
  { title: 'Plan your project', text: 'Tap the parts you need and send the plan to us.', href: '/#planner', words: 'plan estimate start begin scope quote' },
  { title: 'Free website check', text: 'Type the address of your website and see what holds it back.', href: '/check', words: 'seo speed slow google audit test mobile fix old redesign' },
  { title: 'Your name in 3D', text: 'Type a word and the blocks spell it. You can save the picture.', href: '/play', words: 'play fun game logo write download' },
  { title: 'Careers', text: 'Send us something you built. We keep good work on file.', href: '/careers', words: 'job career hiring internship' },
  { title: 'Technologies', text: 'The tools we use, and the projects where we used them.', href: '/technologies', words: 'react next python tech stack tools' },
  { title: 'Privacy policy', text: 'What this website stores, why and for how long.', href: '/privacy', words: 'privacy cookies data delete' },
];
/** Search and quick answers in one panel. Opens with the button or with Ctrl K. */
export function Ask({ more }: { more: Entry[] }) {
  const box = useRef<HTMLDialogElement>(null), [show, setShow] = useState(false), [q, setQ] = useState(''), hits = useMemo(() => search(q, [...FIXED, ...more]), [q, more]), [best, ...rest] = hits, close = () => box.current?.close();
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (box.current?.open) box.current.close(); else box.current?.showModal(); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  /* The button waits until the visitor scrolls, so it never covers the first screen or the name at the end */
  useEffect(() => { const f = () => setShow(scrollY > 240 && scrollY + innerHeight < document.documentElement.scrollHeight - 160); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return (<>
    <button type="button" aria-label="Ask a question" onClick={() => box.current?.showModal()} className={cn('fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center gap-2.5 rounded-xl bg-blue font-[600] text-white shadow-[0_12px_40px_#0009] transition-[transform,opacity,visibility] duration-300 ease-glide hover:scale-105 sm:right-6 sm:bottom-6 sm:w-auto sm:px-6', !show && 'invisible translate-y-5 opacity-0')}><MessageCircleQuestion aria-hidden="true" /><span className="max-sm:hidden">Ask</span></button>
    <dialog ref={box} className="ask rounded-3xl border border-line bg-steel p-0 text-ink shadow-[0_30px_90px_#000]" aria-label="Ask a question or search" onClick={e => { if (e.target === e.currentTarget) close(); }}><div className="p-5 sm:p-6">
      <div className="flex items-center gap-3"><h2 className="mr-auto text-[1.35rem]">Ask us anything</h2><button type="button" onClick={close} aria-label="Close" className="grid size-11 place-items-center rounded-xl hover:bg-ink/10"><X aria-hidden="true" /></button></div>
      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-ink/30 px-4 focus-within:border-sky"><Search className="size-5 shrink-0 text-soft" aria-hidden="true" /><input id="ask" autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Type a question or a word" aria-label="Your question" autoComplete="off" className="min-h-14 w-full bg-transparent outline-none placeholder:text-[#9aa0af]" /></div>
      <div className="mt-4 min-h-[210px]" aria-live="polite">
        {!q.trim() && <ul className="grid gap-1">{TRY.map(t => <li key={t}><button type="button" onClick={() => setQ(t)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 text-left hover:bg-ink/8">{t}<ArrowRight className="size-4.5 text-soft" aria-hidden="true" /></button></li>)}</ul>}
        {best && <div className="rounded-2xl bg-ink/8 p-5"><h3 className="text-[1.15rem]">{best.title}</h3><p className="mt-2 text-soft">{best.text}</p><Link href={best.href} onClick={close} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">Open this<ArrowUpRight className="size-4.5" aria-hidden="true" /></Link></div>}
        {rest.length > 0 && <ul className="mt-2">{rest.map(e => <li key={e.title + e.href}><Link href={e.href} onClick={close} className="flex min-h-12 items-center justify-between gap-3 rounded-xl px-3 hover:bg-ink/8">{e.title}<ArrowUpRight className="size-4.5 shrink-0 text-soft" aria-hidden="true" /></Link></li>)}</ul>}
        {q.trim().length > 1 && !best && <p className="rounded-2xl bg-ink/8 p-5 text-soft">We have no ready answer for that. Send it to us and a person will reply by email.</p>}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4"><Button asChild size="md"><Link href="/contact" onClick={close}>Write to us</Link></Button><Button asChild size="md" variant="line"><Link href="/contact#call" onClick={close}>Book a call</Link></Button></div>
    </div></dialog>
  </>);
}
