'use client';
import { motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { split } from './Mix';

/** A heading whose words are uncovered by a bar of light when it comes into view */
export function Rise({ text, as: T = 'h2', className, now }: { text: string; as?: 'h1' | 'h2' | 'p'; className?: string; now?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null), seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  return <T ref={ref} className={cn(now ? 'rise-now' : 'rise', seen && 'in', className)}>{split(text).map(({ word, alt }, i) => <Fragment key={i}><span style={{ '--i': i } as React.CSSProperties}><span className={alt ? 'alt' : undefined}>{word}</span></span>{' '}</Fragment>)}</T>;
}

/** Pulls its child gently towards the pointer */
export function Magnetic({ children, pull = .28 }: { children: React.ReactNode; pull?: number }) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 }), y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 }), calm = useReducedMotion();
  return <motion.span className="inline-block" style={{ x, y }} onPointerMove={e => { if (calm || e.pointerType === 'touch') return; const b = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - b.left - b.width / 2) * pull); y.set((e.clientY - b.top - b.height / 2) * pull); }} onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.span>;
}

/** Six bars sweep across when the page changes. The first page opens without them. */
export function Curtain() {
  const path = usePathname(), first = useRef(path), [n, setN] = useState(0), calm = useReducedMotion();
  useEffect(() => { if (first.current === path) return; first.current = path; setN(k => k + 1); }, [path]);
  if (!n || calm) return null;
  return <div className="curtain" key={n} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(i => <motion.i key={i} style={{ originY: 0 }} initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ duration: .65, delay: i * .045, ease: [.7, 0, .15, 1] }} />)}</div>;
}

/** A card that leans towards the pointer, with a soft reflection */
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 }), ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 }), gx = useMotionValue(50), gy = useMotionValue(0), shine = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, #ffffff24, transparent 70%)`, calm = useReducedMotion();
  return <motion.div className={cn('group/tilt relative', className)} style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }} onPointerMove={e => { if (calm || e.pointerType === 'touch') return; const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; ry.set((x - .5) * 9); rx.set((.5 - y) * 7); gx.set(x * 100); gy.set(y * 100); }} onPointerLeave={() => { rx.set(0); ry.set(0); }}>{children}<motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover/tilt:opacity-100" style={{ background: shine }} /></motion.div>;
}
