import type { Laptop, LaptopItem } from './laptop';
import type { Ring, RingItem } from './ring';

/* The ring and the laptop for browsers without WebGL. Same moves and the same controls, built from ordinary page elements that CSS turns in space. */
const el = (to: Element, name: string) => { const d = document.createElement('div'); d.className = name; to.append(d); return d; };
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Calls the drawing function on every frame while the element is on screen */
function loop(host: Element, draw: (dt: number, time: number) => void) {
  let raf = 0, last = 0, time = 0, seen = false; const tick = (t: number) => { const dt = Math.max(0, Math.min((t - last) / 1000, .05)); last = t; time += dt; draw(dt, time); raf = seen ? requestAnimationFrame(tick) : 0; };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }); io.observe(host);
  return () => { seen = false; cancelAnimationFrame(raf); io.disconnect(); };
}

export function createPlainRing(host: HTMLElement, items: RingItem[], onFront: (i: number) => void, onReady: () => void): Ring {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, n = items.length, part = 360 / n, off = new AbortController(), root = el(host, 'pring'), rig = el(root, 'pring-rig');
  /* Every project hangs in the ring twice: once facing out, once facing in, so the far side of the circle can be read too */
  const sheets = items.flatMap((it, i) => [0, 1].map(inner => {
    const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = inner ? 480 : 960; c.height = inner ? 300 : 600; rig.append(c); c.style.transform = `rotateY(${i * part}deg) translateZ(calc(var(--far) - ${inner}px)) rotateY(${inner * 180}deg)`;
    const im = new Image(); im.onload = () => { const k = Math.max(c.width / im.width, c.height / im.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, im.width * k, im.height * k); if (!i && !inner) onReady(); }; im.src = it.image; return { c, i, inner };
  }));
  let turn = calm ? 0 : 70, speed = 0, target: number | null = 0, front = -1, held = false, px = 0, pt = 0;
  const stop = loop(host, dt => {
    if (target !== null) { const d = target - turn; turn += calm ? d : d * (1 - Math.exp(-dt * 2.6)); if (Math.abs(d) < .3) target = null; } else if (!held) { speed *= Math.exp(-dt * 2.2); turn += (speed - (calm ? 0 : 8)) * dt; }
    rig.style.transform = `translateZ(calc(var(--far) * -1)) rotateX(var(--lean)) rotateY(${turn}deg)`;
    for (const s of sheets) { const z = Math.cos((turn + s.i * part) * Math.PI / 180); s.c.style.opacity = String(Math.round((s.inner ? .3 + .25 * -z : mix(.4, 1, step(-.1, .9, z))) * 50) / 50); }
    const f = ((Math.round(-turn / part) % n) + n) % n; if (f !== front) onFront(front = f);
  });
  const on = (name: string, f: (e: PointerEvent) => void) => host.addEventListener(name, f as EventListener, { signal: off.signal, passive: true });
  on('pointerdown', e => { if ((e.target as Element).closest('a, button')) return; held = true; target = null; speed = 0; px = e.clientX; pt = e.timeStamp; host.setPointerCapture(e.pointerId); });
  on('pointermove', e => { if (!held) return; const d = (e.clientX - px) / host.clientWidth * 130; turn += d; speed = d / Math.max((e.timeStamp - pt) / 1000, .008) * .5; px = e.clientX; pt = e.timeStamp; }); on('pointerup', () => { held = false; }); on('pointercancel', () => { held = false; });
  return { scroll() {}, go(i) { const want = -i * part; target = want + Math.round((turn - want) / 360) * 360; speed = 0; }, destroy() { stop(); off.abort(); root.remove(); } };
}

export function createPlainLaptop(host: HTMLElement, items: LaptopItem[], onReady: () => void): Laptop {
  const off = new AbortController(), root = el(host, 'plap'), all = el(root, 'plap-all'), base = el(all, 'plap-base'), keys = el(base, 'plap-keys'); for (let i = 0; i < 70; i++) el(keys, i > 60 && i < 66 ? 'space' : ''); el(base, 'plap-pad'); el(all, 'plap-edge');
  const lid = el(all, 'plap-lid'), back = el(lid, 'plap-back'), glass = el(lid, 'plap-glass'); for (let i = 0; i < 4; i++) el(back, '');
  const shots = items.map(it => { const d = el(glass, 'plap-shot'); d.style.backgroundImage = `url(${it.image})`; return d; });
  /* Parts of each screen that float out towards the visitor. The cuts are measured in a 1600 x 1000 picture, the moves in laptop units. */
  const parts = items.flatMap((it, role) => it.cuts.map(([x, y, w, h, dx, dy, dz, grow], k) => { const d = el(lid, 'plap-part'); Object.assign(d.style, { left: `calc(var(--rim) + (100% - 2 * var(--rim)) * ${x / 1600})`, top: `calc(var(--rim) + (100% - 2 * var(--rim)) * ${y / 1000})`, width: `calc((100% - 2 * var(--rim)) * ${w / 1600})`, aspectRatio: `${w}/${h}`, backgroundImage: `url(${it.image})`, backgroundSize: `${160000 / w}% auto`, backgroundPosition: `${x / (1600 - w) * 100}% ${y / (1000 - h) * 100}%`, transitionDelay: `${k * 90}ms` }); return { d, role, to: `translate3d(calc(var(--w) * ${dx * .24}), calc(var(--w) * ${-dy * .24}), calc(var(--w) * ${dz * .17})) scale(${grow})` }; }));
  let p = 0, now = 0, role = 0, tx = 0, ty = 0, mx = 0, my = 0, yaw = 0, open = false, first = true; const show = () => { shots.forEach((s, i) => s.classList.toggle('on', i === role)); parts.forEach(q => { const out = open && q.role === role; q.d.style.transform = out ? q.to : 'translateZ(1px)'; q.d.style.opacity = out ? '1' : '0'; }); }; show();
  const stop = loop(host, (dt, time) => {
    now += (p - now) * (1 - Math.exp(-dt * 7)); mx += (tx - mx) * (1 - Math.exp(-dt * 4)); my += (ty - my) * (1 - Math.exp(-dt * 4)); const o = step(.02, .24, now), side = [-10, 9, -7, 10][role % 4]; yaw += ((o > .9 ? side : 0) - yaw) * (1 - Math.exp(-dt * 2.4));
    all.style.transform = `translateY(calc(var(--w) * ${mix(-.1, 0, o) + Math.sin(time * .8) * .005})) rotateX(${mix(-38, -13, o) + my * 4}deg) rotateY(${mix(-32, 0, o) + yaw + mx * 8 + Math.sin(time * .5)}deg)`; lid.style.transform = `rotateX(${mix(-89.4, 11, o)}deg)`; root.style.setProperty('--on', String(step(.16, .26, now)));
    if ((o > .96) !== open) { open = !open; show(); } if (first) { first = false; onReady(); }
  });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; }, { passive: true, signal: off.signal });
  return { scroll(v) { p = v; }, show(i) { if (i !== role) { role = i; show(); } }, destroy() { stop(); off.abort(); root.remove(); } };
}
