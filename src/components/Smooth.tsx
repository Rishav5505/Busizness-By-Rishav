'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Smooth scrolling and the scroll-driven effects. Marked up with data attributes, so any page can use them. */
export function Smooth() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let undo = () => {}, gone = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: .11, anchors: true }), tick = (t: number) => lenis.raf(t * 1000);
      lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      const ctx = gsap.context(() => {
        const each = (s: string, f: (e: HTMLElement) => void) => document.querySelectorAll<HTMLElement>(s).forEach(f);
        each('[data-drift]', e => gsap.fromTo(e, { yPercent: Number(e.dataset.drift) }, { yPercent: -Number(e.dataset.drift), ease: 'none', scrollTrigger: { trigger: e.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true } }));
        each('[data-stand]', e => gsap.fromTo(e, { rotateX: 36, scale: .82, yPercent: 14 }, { rotateX: 0, scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: e.parentElement!, start: 'top bottom', end: 'top 28%', scrub: .4 } }));
        each('[data-draw]', e => gsap.from(e, { scaleX: 0, transformOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: e, start: 'top 85%', end: 'top 35%', scrub: .5 } }));
        each('[data-flip]', e => gsap.from(e, { rotateX: -58, y: 70, opacity: 0, transformPerspective: 900, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: e, start: 'top 100%', end: 'top 84%', scrub: .5 } }));
        each('[data-cube]', e => { const v = Number(e.dataset.cube); gsap.fromTo(e, { y: v * 190, rotateX: -50 * v }, { y: -v * 190, rotateX: 70 * v, ease: 'none', scrollTrigger: { trigger: e.parentElement!, start: 'top bottom', end: 'bottom top', scrub: .8 } }); });
        each('[data-steps]', e => gsap.from(e.children, { scaleY: 0, ease: 'none', stagger: { each: .05, from: 'random' }, scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom 45%', scrub: .5 } }));
        each('[data-up]', e => gsap.from(e, { yPercent: 60, ease: 'none', scrollTrigger: { trigger: e.parentElement!, start: 'top 85%', end: 'bottom bottom', scrub: .4 } }));
      });
      const refresh = () => ScrollTrigger.refresh(); document.fonts.ready.then(refresh); const ro = new ResizeObserver(refresh); ro.observe(document.querySelector('main') ?? document.body);
      undo = () => { ro.disconnect(); ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
    })();
    return () => { gone = true; undo(); };
  }, [path]);
  return null;
}
