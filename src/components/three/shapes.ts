/** Every scene on the site is made of the same small blocks. A shape says where each block goes. */
export type ShapeName = 'core' | 'cloud' | 'screen' | 'network' | 'layers' | 'knot' | 'phone' | 'helix';
/** Seven numbers per block: position x y z, size x y z, glow 0 to 1 */
export const STRIDE = 7;

const rand = (seed: number) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
type Put = (x: number, y: number, z: number, w: number, h?: number, d?: number, glow?: number) => void;

const build: Record<ShapeName, (n: number, put: Put, r: () => number) => void> = {
  /* A solid cube with light inside. The outer blocks sit a little loose. */
  core(n, put, r) {
    const k = Math.round(Math.cbrt(n)), s = 2.5 / k, c = (k - 1) / 2;
    for (let i = 0; i < k * k * k; i++) {
      const x = i % k - c, y = Math.floor(i / k) % k - c, z = Math.floor(i / k / k) - c, far = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) / c, loose = far > .9 && r() < .17 ? .25 + r() * .75 : 0, push = 1 + loose * .42;
      put(x * s * push, y * s * push, z * s * push, s * .9, s * .9, s * .9, far < .8 ? 1 : r() < .035 ? .8 : 0);
    }
  },
  cloud(n, put, r) {
    for (let i = 0; i < n; i++) { const a = r() * 6.283, h = r() * 2 - 1, q = Math.sqrt(1 - h * h), d = 1.3 + Math.pow(r(), .6) * 3.1, s = .05 + r() * r() * .24; put(Math.cos(a) * q * d * 1.35, h * d * .85, Math.sin(a) * q * d, s, s, s, r() < .14 ? 1 : 0); }
  },
  /* A web page: menu bar, headline, button, picture and three cards */
  screen(n, put) {
    const cols = Math.round(Math.sqrt(n * 1.55)), rows = Math.floor(n / cols), w = 3.7 / cols;
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols, y = Math.floor(i / cols), u = (c + .5) / cols, v = (y + .5) / rows; let d = .35, g = 0;
      if (v < .08) d = u < .12 || u > .78 ? 1.6 : .7;
      else if (v > .17 && v < .33 && u > .07 && u < .46) { d = 2.1; g = .5; }
      else if (v > .38 && v < .43 && u > .07 && u < .4) d = 1;
      else if (v > .48 && v < .56 && u > .07 && u < .22) { d = 2.4; g = 1; }
      else if (v > .15 && v < .6 && u > .55 && u < .93) { d = 1.2 + 1.7 * Math.max(0, 1 - Math.hypot((u - .74) * 6, (v - .375) * 5)); g = d > 2.1 ? .8 : 0; }
      else if (v > .68 && v < .94) { const k = (u - .06) / .3; if (u > .06 && u < .94 && k % 1 < .86) { d = 1.25; g = .1; } if (d > 1 && v < .74 && k % 1 < .3) g = .55; }
      put((u - .5) * 3.7, (.5 - v) * rows * w, d * w * .5 - .1, w * .93, w * .93, w * d, g);
    }
  },
  /* A centre, satellites, and the links between them */
  network(n, put, r) {
    const core = Math.floor(n * .24), hubs = 9, per = Math.floor(n * .036), links = n - core - hubs * per, at: number[][] = [];
    for (let h = 0; h < hubs; h++) { const y = 1 - (h + .5) * 2 / hubs, q = Math.sqrt(1 - y * y), a = h * 2.4; at.push([Math.cos(a) * q * 1.75, y * 1.6, Math.sin(a) * q * 1.75]); }
    for (let i = 0; i < core; i++) { const y = 1 - (i + .5) * 2 / core, q = Math.sqrt(1 - y * y), a = i * 2.39996; put(Math.cos(a) * q * .62, y * .62, Math.sin(a) * q * .62, .085, .085, .085, i % 3 ? 0 : 1); }
    at.forEach(([x, y, z], h) => { for (let i = 0; i < per; i++) { const k = 1 - (i + .5) * 2 / per, q = Math.sqrt(1 - k * k), a = i * 2.39996; put(x + Math.cos(a) * q * .2, y + k * .2, z + Math.sin(a) * q * .2, .09, .09, .09, h % 3 === 0 && i % 2 ? 1 : 0); } });
    for (let i = 0; i < links; i++) { const h = i % hubs, t = .36 + Math.floor(i / hubs) / Math.ceil(links / hubs) * .52, [x, y, z] = at[h], j = .015; put(x * t + (r() - .5) * j, y * t + (r() - .5) * j, z * t + (r() - .5) * j, .035, .035, .035, .5); }
  },
  /* Interface, rules, services, data */
  layers(n, put, r) {
    const k = Math.floor(Math.sqrt(n / 4)), s = 2.5 / k;
    for (let l = 0; l < 4; l++) for (let i = 0; i < k * k; i++) { const x = i % k - (k - 1) / 2, z = Math.floor(i / k) - (k - 1) / 2, tall = r() < .22 ? 1 + r() * 2.2 : .5; put(x * s, (l - 1.5) * .72 + tall * s * .25, z * s, s * .9, s * tall * .55, s * .9, r() < .06 + (l === 1 ? .1 : 0) ? 1 : 0); }
  },
  knot(n, put) {
    const ring = 9, len = Math.floor(n / ring), P = (t: number) => { const q = Math.cos(3 * t) * .5 + 1.15; return [q * Math.cos(2 * t), Math.sin(3 * t) * .78, q * Math.sin(2 * t)]; };
    for (let i = 0; i < len; i++) {
      const t = i / len * 6.28319, a = P(t), b = P(t + .01), T = a.map((v, k) => b[k] - v), m = Math.hypot(...T), f = T.map(v => v / m), up = [0, 1, 0], s = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]], sm = Math.hypot(...s) || 1, S = s.map(v => v / sm), U = [S[1] * f[2] - S[2] * f[1], S[2] * f[0] - S[0] * f[2], S[0] * f[1] - S[1] * f[0]];
      for (let j = 0; j < ring; j++) { const w = j / ring * 6.28319 + i * .12, R = .3; put(...([0, 1, 2].map(k => a[k] + (S[k] * Math.cos(w) + U[k] * Math.sin(w)) * R) as [number, number, number]), .115, .115, .115, j === 0 ? 1 : 0); }
    }
  },
  phone(n, put) {
    const cols = Math.round(Math.sqrt(n / 2.05)), rows = Math.floor(n / cols), w = 1.75 / cols;
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols, y = Math.floor(i / cols), u = (c + .5) / cols, v = (y + .5) / rows, edge = c === 0 || c === cols - 1 || y === 0 || y === rows - 1; let d = edge ? 3 : .6, g = 0;
      if (!edge) { if (v > .07 && v < .15 && u > .12 && u < .55) d = 1.5; if (v > .2 && v < .47 && u > .1 && u < .9) { d = 1.9; g = u + v < .85 ? .9 : 0; } if (v > .53 && v < .8 && Math.floor(v * 26) % 3 && u > .1 && u < .9) d = 1.3; if (v > .86 && v < .93 && u > .2 && u < .8) { d = 2; g = 1; } }
      put((u - .5) * 1.75, (.5 - v) * rows * w, d * w * .5 - .12, w * .92, w * .92, w * d, g);
    }
  },
  helix(n, put) {
    const rungs = 22, per = 7, strand = Math.floor((n - rungs * per) / 2);
    for (let i = 0; i < strand * 2; i++) { const t = Math.floor(i / 2) / strand, a = t * 13 + (i % 2) * Math.PI, w = .1; put(Math.cos(a) * .95 + Math.sin(i * 2.1) * .06, (t - .5) * 3.7, Math.sin(a) * .95 + Math.cos(i * 1.7) * .06, w, w, w, i % 11 === 0 ? 1 : 0); }
    for (let k = 0; k < rungs; k++) { const t = (k + .5) / rungs, a = t * 13; for (let j = 0; j < per; j++) { const q = (j + 1) / (per + 1) * 2 - 1; put(Math.cos(a) * .95 * q, (t - .5) * 3.7, Math.sin(a) * .95 * q, .05, .05, .05, j === 3 ? 1 : .25); } }
  },
};

const cache = new Map<string, Float32Array>();
export function shape(name: ShapeName, n: number): Float32Array {
  const key = name + n, old = cache.get(key); if (old) return old;
  const out = new Float32Array(n * STRIDE); let i = 0; // blocks that a shape does not need stay at size 0
  build[name](n, (x, y, z, w, h = w, d = w, g = 0) => { if (i < n) out.set([x, y, z, w, h, d, g], i++ * STRIDE); }, rand(7));
  cache.set(key, out); return out;
}
