'use client';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { Laptop, LaptopItem } from '@/three/laptop';
import { Rise } from './fx';
import { tier } from './three/Scene';

const ROLES = [['student', 'Student', 'Takes tests with negative marking, joins live classes, keeps a daily streak and asks doubts with a photo.'], ['parent', 'Parent', 'Sees attendance, test scores and fees at a glance, pays online and chats with teachers.'], ['teacher', 'Teacher', 'Runs the timetable, takes attendance by QR code, enters marks and builds tests from a question bank.'], ['admin', 'Admin', 'Collects fees, follows up on enquiries, approves admissions and tracks salaries and expenses.']] as const;
/* Cards that float out of each screen, measured in the pictures */
const ITEMS: LaptopItem[] = [
  { image: '/work/oasis/student.webp', cuts: [[355, 336, 290, 136, -.62, .16, .75, 1.35], [357, 499, 384, 186, -.5, -.3, .95, 1.25], [1276, 336, 290, 136, .3, .12, .8, 1.4]] },
  { image: '/work/oasis/parent.webp', cuts: [[321, 367, 402, 145, -.58, -.4, .85, 1.25], [1163, 538, 403, 416, .28, -.06, .85, 1.12], [742, 367, 402, 145, -.12, -.62, .65, 1.15]] },
  { image: '/work/oasis/teacher.webp', cuts: [[1397, 291, 146, 160, .36, .1, .85, 1.7], [379, 291, 143, 124, -.62, .1, .8, 1.7], [720, 556, 142, 124, -.06, -.22, .7, 1.6]] },
  { image: '/work/oasis/admin.webp', cuts: [[602, 522, 228, 148, -.72, -.12, .9, 1.55], [1159, 315, 379, 154, .3, .26, .8, 1.25], [1093, 522, 228, 148, .5, -.26, .95, 1.5]] },
];
const OPEN = .24;
/** The Oasis system on a 3D laptop. Scrolling opens it and goes through the four logins. Without 3D, a still screen and the buttons do the same job. */
export function Portals() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), top = useRef<Laptop | null>(null), [on, setOn] = useState(0), [live, setLive] = useState(false), [ready, setReady] = useState(false), [open, setOpen] = useState(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || tier() === 'off') return;
    const el = root.current!; let gone = false; setLive(true);
    const f = () => { const b = el.getBoundingClientRect(), lead = innerHeight * .45, p = Math.min(1, Math.max(0, (lead - b.top) / (b.height - innerHeight + lead))), i = Math.min(3, Math.max(0, Math.floor((p - OPEN) / (1 - OPEN) * 4))); top.current?.scroll(p); top.current?.show(i); setOn(i); setOpen(p > .2); };
    const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); import('@/three/laptop').then(({ createLaptop }) => { if (gone) return; top.current = createLaptop(cv.current!, ITEMS, tier() === 'low', () => setReady(true)); if (!top.current) setLive(false); f(); }).catch(() => setLive(false)); }, { rootMargin: '900px 0px' }); near.observe(el);
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); return () => { gone = true; near.disconnect(); removeEventListener('scroll', f); removeEventListener('resize', f); top.current?.destroy(); top.current = null; };
  }, []);
  /* In 3D a button moves the page to its part of the scroll, so the two never disagree */
  const pick = (i: number) => { if (!live) return setOn(i); const el = root.current!, lead = innerHeight * .45, p = OPEN + (i + .5) / 4 * (1 - OPEN); scrollTo({ top: el.getBoundingClientRect().top + scrollY - lead + p * (el.offsetHeight - innerHeight + lead), behavior: 'instant' }); };
  return (
    <section ref={root} className={cn('portal relative', live && 'portal-live')}><div className="portal-stage overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(58%_52%_at_50%_54%,var(--g1),transparent_76%)] opacity-60" />
      {live && <canvas ref={cv} role="img" aria-label={`A laptop with the ${ROLES[on][1].toLowerCase()} view of the Oasis software`} className={cn('pointer-events-none absolute inset-0 size-full transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')} />}
      <div className="portal-in wrap"><div className={cn('portal-head text-center transition-[opacity,translate] duration-600 ease-glide', open && 'portal-away')}><Rise text="A complete *system* for one institute" className="h-lg mx-auto max-w-[17ch]" /><p className="lead mx-auto mt-5">Oasis is a coaching institute in Patna. We built its website and the software behind it.</p></div>
        {!live && <div className="mx-auto my-12 max-w-[1080px] overflow-hidden rounded-2xl border border-line shadow-[0_40px_120px_-30px_#ff6a1a80]"><img src={ITEMS[on].image} alt={`Oasis, ${ROLES[on][1].toLowerCase()} view`} width={1600} height={1000} loading="lazy" className="w-full" /></div>}
        <div className="portal-foot grid justify-items-center gap-4 text-center"><div className="glass flex w-full rounded-2xl p-1.5 sm:w-fit" role="group" aria-label="Choose a login">{ROLES.map(([k, n], i) => <button key={k} type="button" aria-pressed={on === i} onClick={() => pick(i)} className={cn('relative min-h-12 grow rounded-xl px-2 text-[.98rem] font-[620] sm:px-8', on === i ? 'text-white' : 'text-ink hover:text-[#ffb488]')}>{on === i && <motion.span layoutId="role" className="absolute inset-0 rounded-xl bg-[#b8480c]" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}<span className="relative">{n}</span></button>)}</div>
          <p className="max-w-[62ch] text-[1.08rem] text-ink/90 max-sm:min-h-[5em]" aria-live="polite">{ROLES[on][2]}</p><p className="text-[.92rem] text-soft max-sm:max-w-[27ch]">Real screens from the software, filled with sample names and numbers.</p></div>
      </div></div></section>
  );
}
