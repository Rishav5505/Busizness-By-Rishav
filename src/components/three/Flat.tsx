'use client';
import { useEffect, useRef } from 'react';
import { shape, STRIDE, type ShapeName } from './shapes';
import type { BlocksProps } from './Blocks';
import { FRONT, LEAN } from './facing';

type RGB = [number, number, number];
const rgb = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as RGB, mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], WHITE: RGB = [226, 234, 255], NIGHT: RGB = [9, 11, 22];
const css = (v: RGB, o = 1) => `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${o})`;
/* The six sides: direction and corners */
const SIDES: [number[], number[][]][] = [[[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]], [[-1, 0, 0], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]]], [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]], [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]], [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]]];

/** The same moving blocks, drawn without the graphics chip. For computers where the browser has WebGL switched off or blocked. */
export default function Flat({ shape: wanted, light, count, snap, progress, offset = [0, 0], calm, fill = 1, live, onReady }: BlocksProps & { live: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), now = useRef({ light, wanted, progress, fill, live, calm, onReady, ox: offset[0], oy: offset[1] }), wake = useRef(() => {}), n = count ? Math.round(count * .5) : 343;
  useEffect(() => { now.current = { light, wanted, progress, fill, live, calm, onReady, ox: offset[0], oy: offset[1] }; wake.current(); });
  useEffect(() => {
    const el = cv.current!, g = el.getContext('2d'); if (!g) return; if (snap) snap.current = () => el.toDataURL('image/png');
    const at = shape(now.current.wanted, n).slice(); let name = now.current.wanted, to = shape(name, n), from = to.slice(), t = 1, raf = 0, last = 0, time = 0, w = 0, h = 0, ry = NaN, rx = 0, p = 0, full = now.current.fill, px = 0, py = 0, tx = 0, ty = 0, over = 0, hover = 0, hit = 9, soft = 1, frames = 0, shown = false, cost = 0, res = Math.min(devicePixelRatio || 1, 1.5);
    let blue = rgb(now.current.light[3]), violet = rgb(now.current.light[4]); const paper = Boolean(el.closest('.paper')), halo = document.createElement('canvas'), hg = halo.getContext('2d')!, SMALL = 7;
    const size = () => { w = el.clientWidth; h = el.clientHeight; el.width = Math.round(w * res); el.height = Math.round(h * res); halo.width = Math.max(1, Math.round(el.width / SMALL)); halo.height = Math.max(1, Math.round(el.height / SMALL)); wake.current(); };
    const order = Array.from({ length: n }, (_, i) => i), P = new Float32Array(n * 3), deep = new Float32Array(n), S = new Float32Array(n * 4);
    const draw = () => {
      raf = 0; const c = now.current; if (!w || !h) return; /* One clock only: in some browsers the time given to a frame differs from this one */ const start = performance.now(), dt = Math.max(0, Math.min((start - last) / 1000, .05)); last = start; if (!c.calm) time += dt;
      if (c.wanted !== name) { name = c.wanted; from = at.slice(); to = shape(name, n); t = c.calm ? 1 : 0; } t = Math.min(1, t + dt / 1.9);
      const kind = (name.startsWith('word:') ? 'hello' : name) as ShapeName, ease = c.calm ? 1 : 1 - Math.exp(-dt * 4); px += (tx - px) * ease; py += (ty - py) * ease; hover += (over - hover) * ease; p += ((c.progress?.current || 0) - p) * (c.calm ? 1 : 1 - Math.exp(-dt * 7)); full += (c.fill - full) * (c.calm ? 1 : 1 - Math.exp(-dt * 3.2));
      const wide = w / h, side = wide > 1 && w > 900, fit = Math.max(kind === 'hello' ? .82 : 1, (kind === 'hello' ? 1.2 : 1.02) / wide) * (kind === 'core' && c.ox > 0 && side ? 1.13 : 1), front = FRONT[kind], turn = front !== undefined ? front + px * .4 + Math.sin(time * .7) * .2 : kind === 'globe' ? -1.35 + Math.sin(time * .16) * .55 + px * .5 : .62 + time * .22 + px * .55, tilt = LEAN[kind] !== undefined ? LEAN[kind]! - py * .12 : front !== undefined ? -.05 - py * .1 : kind === 'rocket' ? .06 : .34 - py * .16, glide = c.calm || Number.isNaN(ry) ? 1 : 1 - Math.exp(-dt * 3);
      ry = Number.isNaN(ry) ? turn : ry + (turn - ry) * glide; rx += (tilt - rx) * glide; hit = Math.min(hit + dt, 9); const wave = hit < 2.4 ? Math.exp(-hit * 2.1) * Math.sin(Math.min(hit * 7, Math.PI / 2)) * soft : 0;
      const base = mix(NIGHT, blue, paper ? .82 : .17), tint2 = c.calm ? 1 : 1 - Math.exp(-dt * 3); blue = mix(blue, rgb(c.light[3]), tint2); violet = mix(violet, rgb(c.light[4]), tint2);
      /* The camera, as in the WebGL scene */
      const cx = Math.sin(p * 2.4) * 1.5 * (1 - p), cy = .5 + Math.sin(p * Math.PI) * 1.1 - py * .15, cz = (7.3 + Math.sin(p * Math.PI) * 1.2) * fit, dist = Math.hypot(cx, cy, cz), ya = Math.atan2(cx, cz), xa = Math.asin(cy / dist), focal = h * res / 2 / Math.tan(17 * Math.PI / 180);
      const sy = Math.sin(ry), ky = Math.cos(ry), sx = Math.sin(rx), kx = Math.cos(rx), sa = Math.sin(-ya), ka = Math.cos(-ya), sb = Math.sin(xa), kb = Math.cos(xa), ox = c.ox * (side ? 1 : 0), oy = side ? c.oy : wide > 1 ? 0 : Math.min(c.oy, .28);
      /* One turn of the model and the camera together */
      const M = (x: number, y: number, z: number, m: number[]) => { const x1 = x * ky + z * sy, z1 = z * ky - x * sy, y2 = y * kx - z1 * sx, z2 = y * sx + z1 * kx, x3 = x1 * ka + z2 * sa, z3 = z2 * ka - x1 * sa; m[0] = x3; m[1] = y2 * kb - z3 * sb; m[2] = y2 * sb + z3 * kb; return m; };
      const X = M(1, 0, 0, []), Y = M(0, 1, 0, []), Z = M(0, 0, 1, []), O = [ox * ka, oy * kb - (-ox * sa) * sb, oy * sb + (-ox * sa) * kb], half = w * res / 2, mid = h * res / 2, ux = px * 2.5 * wide - ox, uy = py * 2.5 - oy, m: number[] = [];
      for (let i = 0; i < n; i++) {
        const o = i * STRIDE, lag = ((i * 7919) % 997) / 997 * .45, k = Math.max(0, Math.min(1, (t - lag) / .55)), e = k * k * k * (k * (k * 6 - 15) + 10), arc = Math.sin(e * Math.PI) * .55; for (let j = 0; j < STRIDE; j++) at[o + j] = from[o + j] + (to[o + j] - from[o + j]) * e;
        const has = Math.max(0, Math.min(1, (full * 1.04 - i / n) * 26)); let y = at[o + 1] * (1 + arc) + (c.calm ? 0 : Math.sin(time * .9 + i * 1.7) * .012 * (kind === 'cloud' ? 5 : 1)) + (1 - has) * .8; const x = at[o] * (1 + arc), z = at[o + 2] * (1 + arc); if (kind === 'wave') y += Math.sin(Math.hypot(x, z) * 2.3 - time * 1.7) * Math.cos(x * .8 + time * .5) * .3 * e;
        M(x, y, z, m); const ax = m[0] - ux, ay = m[1] - uy, az = m[2] - .9, d2 = ax * ax + ay * ay + az * az, near = hover < .01 ? 0 : Math.max(0, 1 - d2 / .85) * hover, f = near * near * .42 / Math.sqrt(d2 + .02) + (wave > .002 ? wave * 1.9 * Math.exp(-d2 * .22) / Math.sqrt(d2 + .15) : 0);
        P[i * 3] = m[0] + ax * f + O[0]; P[i * 3 + 1] = m[1] + ay * f + O[1]; P[i * 3 + 2] = m[2] + az * f + O[2]; deep[i] = P[i * 3 + 2]; S[i * 4] = at[o + 3] * has / 2; S[i * 4 + 1] = at[o + 4] * has / 2; S[i * 4 + 2] = at[o + 5] * has / 2; S[i * 4 + 3] = Math.min(1, at[o + 6] * (.8 + (c.calm ? 0 : .2 * Math.sin(time * 1.6 + i))) + near * .35 + wave * .6);
      }
      order.sort((a, b) => deep[a] - deep[b]); g.clearRect(0, 0, el.width, el.height); g.lineJoin = 'round'; hg.clearRect(0, 0, halo.width, halo.height);
      const axes = [X, Y, Z], Q = new Float32Array(8);
      for (const i of order) {
        const a = S[i * 4] * .93, b = S[i * 4 + 1] * .93, d = S[i * 4 + 2] * .93; if (a < .004 || dist - deep[i] < .4) continue; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], glow = S[i * 4 + 3], tint = mix(blue, violet, (i * .618) % 1), far = Math.max(0, Math.min(1, (z + 2.6) / 4.6)), zoom = focal / (dist - z), px = zoom * Math.min(a, b) * 2;
        /* Bright blocks also light up the air around them */
        if (glow > .5 && !paper) { hg.fillStyle = css(tint, (glow - .4) * .55); hg.beginPath(); hg.arc((half + x * zoom) / SMALL, (mid - y * zoom) / SMALL, px * 1.25 / SMALL, 0, 7); hg.fill(); }
        for (const [q, corners] of SIDES) {
          const s = q[0] || q[1] || q[2], A = axes[q[0] ? 0 : q[1] ? 1 : 2], nx = A[0] * s, ny = A[1] * s, nz = A[2] * s, r = q[0] ? a : q[1] ? b : d; if ((x + nx * r) * -nx + (y + ny * r) * -ny + (dist - z - nz * r) * nz <= 0) continue;
          /* Studio lights: the first colour from the left, the second from the right, white from above */
          const left = Math.max(0, -nx) ** 1.6, right = Math.max(0, nx) ** 1.6, top = Math.max(0, ny) ** 5, face = Math.max(0, nz) ** 3; let col = mix(base, blue, left * .85 + face * .34); col = mix(col, violet, right * .72); col = mix(col, WHITE, top * .34); col = mix(col, tint, Math.min(1, glow * 1.15)); col = mix(col, WHITE, glow * (.12 + top * .25)); col = mix(base, col, .5 + .5 * far);
          for (let j = 0; j < 4; j++) { const v = corners[j], Z1 = z + X[2] * v[0] * a + Y[2] * v[1] * b + Z[2] * v[2] * d, u = focal / (dist - Z1); Q[j * 2] = half + (x + X[0] * v[0] * a + Y[0] * v[1] * b + Z[0] * v[2] * d) * u; Q[j * 2 + 1] = mid - (y + X[1] * v[0] * a + Y[1] * v[1] * b + Z[1] * v[2] * d) * u; }
          let paint: string | CanvasGradient = css(col);
          /* Polished metal: a sheen that runs from the upper corner to the lower one */
          if (px > 9) { let hi = 0, lo = 0; for (let j = 1; j < 4; j++) { if (Q[j * 2 + 1] + Q[j * 2] * .35 < Q[hi * 2 + 1] + Q[hi * 2] * .35) hi = j; if (Q[j * 2 + 1] + Q[j * 2] * .35 > Q[lo * 2 + 1] + Q[lo * 2] * .35) lo = j; } paint = g.createLinearGradient(Q[hi * 2], Q[hi * 2 + 1], Q[lo * 2], Q[lo * 2 + 1]); paint.addColorStop(0, css(mix(col, mix(tint, WHITE, .45), .34))); paint.addColorStop(.36, css(col)); paint.addColorStop(1, css(mix(col, NIGHT, paper ? .16 : glow > .5 ? .2 : .5))); }
          g.beginPath(); g.moveTo(Q[0], Q[1]); g.lineTo(Q[2], Q[3]); g.lineTo(Q[4], Q[5]); g.lineTo(Q[6], Q[7]); g.closePath(); g.fillStyle = paint; g.fill(); g.strokeStyle = paint; g.lineWidth = Math.max(.6, px * .085); g.stroke();
          if (px > 6) { g.strokeStyle = css(mix(mix(col, tint, .5), WHITE, .3 + top * .4), (.2 + .4 * far) * (nz > .1 || top ? 1 : .6)); g.lineWidth = Math.max(.6, px * .022); g.stroke(); }
        }
      }
      if (!paper) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75; g.imageSmoothingQuality = 'high'; g.drawImage(halo, 0, 0, el.width, el.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      /* The still picture goes only when something was really drawn */
      frames++; if (!shown && frames % 10 === 2) { try { const d = g.getImageData(0, Math.round(el.height * .2), el.width, Math.round(el.height * .6)).data; for (let i = 3; i < d.length; i += 40) if (d[i]) { shown = true; break; } } catch { shown = true; } if (shown) c.onReady?.(); }
      /* A slow computer gets a coarser picture, never a frozen one */
      cost += (performance.now() - start - cost) * .1; if (frames > 40 && cost > 24 && res > .7) { res *= .8; frames = 10; cost = 12; size(); }
      if (c.live && !c.calm) wake.current(); else if (c.calm && frames < 4) wake.current();
    };
    wake.current = () => { if (!raf && (now.current.live || frames < 3 || now.current.calm)) { raf = requestAnimationFrame(draw); if (performance.now() - last > 200) last = performance.now(); } };
    const spot = (X: number, Y: number) => { const b = el.getBoundingClientRect(); tx = Math.max(-1.4, Math.min(1.4, (X - b.left) / b.width * 2 - 1)); ty = Math.max(-1.4, Math.min(1.4, 1 - (Y - b.top) / b.height * 2)); return X > b.left && X < b.right && Y > b.top && Y < b.bottom; };
    const move = (e: PointerEvent) => { spot(e.clientX, e.clientY); over = 1; }, tap = (e: MouseEvent) => { if (!(e.target as Element).closest('a, button, input, textarea, select') && spot(e.clientX, e.clientY)) { px = tx; py = ty; soft = 1; hit = 0; } }, lift = () => { over = 0; };
    const pulse = setInterval(() => { if (!now.current.calm && !over && hit >= 9) { soft = .26; hit = 0; } }, 6500), ro = new ResizeObserver(size); ro.observe(el);
    if (!now.current.calm) { addEventListener('pointermove', move, { passive: true }); addEventListener('click', tap); addEventListener('touchend', lift); }
    return () => { cancelAnimationFrame(raf); raf = -1; wake.current = () => {}; clearInterval(pulse); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('click', tap); removeEventListener('touchend', lift); };
  }, [n, snap]);
  return <canvas ref={cv} style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }} aria-hidden="true" />;
}
