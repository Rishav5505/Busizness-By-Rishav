'use client';
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/** A heading whose words rise into place when it comes into view */
export function Rise({ text, as: T = 'h2', className, now }: { text: string; as?: 'h1' | 'h2' | 'p'; className?: string; now?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null), seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  return <T ref={ref} className={cn(now ? 'rise-now' : 'rise', seen && 'in', className)}>{text.split(' ').map((w, i) => <Fragment key={i}><span style={{ '--i': i } as React.CSSProperties}><span>{w}</span></span>{' '}</Fragment>)}</T>;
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
