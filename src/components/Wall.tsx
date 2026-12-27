'use client';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import Link from 'next/link';
import { useRef } from 'react';

export type WallItem = { slug: string; title: string; kind: string; image: string };
/** Every project on a tilted wall. The columns slide past each other while the page scrolls; a screen rises when you point at it. */
export function Wall({ items, children }: { items: WallItem[]; children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null), still = useReducedMotion(), { scrollYProgress } = useScroll({ target: root, offset: ['start end', 'end start'] }), p = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: .4 });
  const up = useTransform(p, [0, 1], still ? ['-18%', '-18%'] : ['2%', '-38%']), down = useTransform(p, [0, 1], still ? ['-18%', '-18%'] : ['-38%', '2%']);
  const cols = [0, 1, 2, 3].map(c => items.filter((_, i) => i % 4 === c)).filter(c => c.length);
  return (
    <section ref={root} className="wall"><div className="wall-head wrap">{children}</div>
      <div className="wall-view"><div className="wall-tilt">{cols.map((col, c) => <motion.div key={c} style={{ y: c % 2 ? down : up }} className="wall-col">{[0, 1].map(copy => col.map(x => <Link key={x.slug + copy} href={`/work/${x.slug}`} className="wall-card" {...(copy && { 'aria-hidden': true, tabIndex: -1 })}><img src={x.image} alt="" width={1920} height={1200} loading="lazy" decoding="async" /><span className="wall-name"><b>{x.title}</b><span>{x.kind}</span></span></Link>))}</motion.div>)}</div></div>
    </section>
  );
}
