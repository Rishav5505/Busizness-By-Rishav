'use client';
import { useEffect } from 'react';

/** All scroll effects for the home page. Loaded after the page is readable, skipped for people who prefer less motion. */
export function Motion() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let undo = () => {}, gone = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: .12, anchors: true }), tick = (t: number) => lenis.raf(t * 1000);
      lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      const $ = (s: string) => document.querySelector<HTMLElement>(s)!, bar = $('.head').offsetHeight, mm = gsap.matchMedia();

      /* 1. The shutter lifts and the shelf inside settles into place */
      const inside = $('.inside'); inside.inert = true;
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: `top ${bar}`, end: 'bottom bottom', scrub: .4, onUpdate: t => { inside.inert = t.progress < .5; } } })
        .to('[data-shutter]', { yPercent: -102, ease: 'power1.inOut', duration: 1 })
        .from('.shelf a', { '--y': 46, stagger: .06, ease: 'power2.out', duration: .7 }, .25)
        .from('.inside h2, .inside p', { yPercent: 40, opacity: 0, ease: 'power2.out', duration: .5 }, .35);
      const lift = () => lenis.scrollTo($('.hero').offsetTop + $('.hero').offsetHeight - innerHeight, { duration: 1.8 });
      $('.handle').addEventListener('click', lift);

      /* 2. Work travels sideways on wide screens; phones swipe it */
      mm.add('(min-width: 901px)', () => {
        const track = $('.track'), far = () => track.scrollWidth - innerWidth;
        const go = gsap.to(track, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: '.scroller', start: `top ${bar}`, end: () => '+=' + far(), pin: true, scrub: .5, invalidateOnRefresh: true, anticipatePin: 1 } });
        document.querySelectorAll('.panel .mob').forEach(m => gsap.fromTo(m, { yPercent: 26 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: m.closest('.panel')!, containerAnimation: go, start: 'left right', end: 'right left', scrub: true } }));
        const focus = (e: FocusEvent) => { // keyboard users: bring the focused panel into view
          const p = (e.target as HTMLElement).closest<HTMLElement>('.panel'), st = go.scrollTrigger!;
          $('.scroller').scrollLeft = 0; if (p && (e.target as HTMLElement).matches(':focus-visible')) lenis.scrollTo(st.start + Math.min(p.offsetLeft - 40, far()), { immediate: true });
        };
        track.addEventListener('focusin', focus); return () => track.removeEventListener('focusin', focus);
      });

      /* 3. One order, three screens */
      const scene = $('.scene'), steps = document.querySelectorAll('.path .steps li');
      const wide = innerWidth > 860 ? '55%' : '88%';
      steps.forEach((li, i) => ScrollTrigger.create({ trigger: li, start: `top ${wide}`, end: `bottom ${wide}`, onToggle: t => { if (t.isActive) scene.dataset.on = String(i); } }));

      /* 4. The line draws itself, the name rises */
      gsap.from('.rule', { scaleX: 0, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top 80%', end: 'top 25%', scrub: .5 } });
      gsap.from('.huge', { yPercent: 70, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 70%', end: 'bottom bottom', scrub: .5 } });
      gsap.fromTo('.band img', { yPercent: -15 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
      if ($('.screens')) gsap.fromTo('.screens', { rotateX: 34, scale: .82, yPercent: 16 }, { rotateX: 0, scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.deck', start: 'top bottom', end: 'top 35%', scrub: .4 } });
      const refresh = () => ScrollTrigger.refresh(); document.fonts.ready.then(refresh);
      document.querySelectorAll('details').forEach(d => d.addEventListener('toggle', refresh));
      undo = () => { mm.revert(); ScrollTrigger.getAll().forEach(t => t.kill()); gsap.ticker.remove(tick); lenis.destroy(); $('.handle')?.removeEventListener('click', lift); };
    })();
    return () => { gone = true; undo(); };
  }, []);
  return null;
}
