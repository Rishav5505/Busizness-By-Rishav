'use client';
import { motion } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { Cubes } from './Cubes';
import { Rise } from './fx';

const ROLES = [['student', 'Student', 'Takes tests with negative marking, joins live classes, keeps a daily streak and asks doubts with a photo.'], ['parent', 'Parent', 'Sees attendance, test scores and fees at a glance, pays online and chats with teachers.'], ['teacher', 'Teacher', 'Runs the timetable, takes attendance by QR code, enters marks and builds tests from a question bank.'], ['admin', 'Admin', 'Collects fees, follows up on enquiries, approves admissions and tracks salaries and expenses.']] as const;
/** Four real screens of the Oasis system. Picking a role brings its screen to the front. */
export function Portals() {
  const [on, setOn] = useState(0);
  return (
    <section className="sec relative overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(60%_38%_at_50%_58%,var(--g1),transparent_75%)]" /><Cubes set="c" /><div className="wrap relative">
      <div className="split"><Rise text="A complete *system* for one institute" className="h-lg max-w-[12ch]" /><p className="lead">Oasis is a coaching institute in Patna. We built its website and the software behind it. Pick a login to look inside.</p></div>
      <div className="mt-12 flex w-full rounded-xl bg-ink/8 p-1.5 sm:w-fit" role="group" aria-label="Choose a login">{ROLES.map(([k, n], i) => <button key={k} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={cn('relative min-h-12 grow rounded-xl px-2 text-[.98rem] sm:px-7', on === i ? 'text-night' : 'text-ink hover:text-sky')}>{on === i && <motion.span layoutId="role" className="absolute inset-0 rounded-xl bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}<span className="relative">{n}</span></button>)}</div>
      <p className="lead mt-6 min-h-[6.4em] max-w-[62ch] sm:min-h-[3.2em]" aria-live="polite">{ROLES[on][2]}</p>
      <div className="deck mx-auto mt-10 max-w-[1080px] sm:mt-20"><div className="screens" data-stand>{ROLES.map(([k, n], i) => { const d = (i - on + 4) % 4; return <button key={k} type="button" tabIndex={-1} aria-hidden={d > 0} onClick={() => setOn(i)} style={{ '--d': d } as React.CSSProperties}><img src={`/work/oasis/${k}.webp`} alt={`Oasis, ${n.toLowerCase()} view`} width={1600} height={1000} loading="lazy" /></button>; })}</div></div>
      <p className="mt-7 text-center text-[.98rem] text-soft">Real screens from the software, filled with sample names and numbers.</p>
    </div></section>
  );
}
