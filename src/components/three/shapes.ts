/** Every scene on the site is made of the same small blocks. A shape says where each block goes. */
export type ShapeName = 'core' | 'cloud' | 'screen' | 'network' | 'layers' | 'knot' | 'phone' | 'helix' | 'lens' | 'tower' | 'rocket' | 'globe' | 'hello' | 'wave' | 'check' | 'gem' | 'cap' | 'car' | 'bag' | 'house' | 'ask' | 'book' | 'letter';
/** Seven numbers per block: position x y z, size x y z, glow 0 to 1 */
export const STRIDE = 7;

const rand = (seed: number) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
type Put = (x: number, y: number, z: number, w: number, h?: number, d?: number, glow?: number) => void;

/** Which of 2,000 evenly spread points on a sphere are land. One bit each, from Natural Earth data (public domain). */
const LAND = '004242143003b99bdcdbcaf6fed6f7f295959cdcb4eee73f3939b9cdcf4e4e7b73539b9a9ccc64e62327153909a8cc4c466a7253919e8c84f464a621353929a9cd4e4a4a725252829c1494a4a2a525202929090c2a6a404142921010948085851420212141082a4a41420a0210509280041520a08105002a284150028a8054500281151400a0c50540282101508a0a4050420280141080a0450502282111400a0a14502222811400a8a04445022a10114088840450202281150808a040440228100140808c0040200200000000800004000000010004080000000200000000000004000000000000000000000000000000000000000000000000';
const HELLO = ['10001 11111 10000 10000 01110', '10001 10000 10000 10000 10001', '10001 10000 10000 10000 10001', '11111 11110 10000 10000 10001', '10001 10000 10000 10000 10001', '10001 10000 10000 10000 10001', '10001 11111 11111 11111 01110'];

/** Distance from a point to a line between two points */
const line = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t); };
/**
 * Builds a solid object from its description. `at` returns the glow of a point inside the object, or -1 outside it.
 * Only the skin is kept, and the block size is the smallest one that fits the number of blocks we have.
 */
function solid(n: number, put: Put, [w, h, d]: [number, number, number], at: (x: number, y: number, z: number) => number) {
  const skin = (s: number, out?: Put) => {
    let k = 0; const X = Math.ceil(w / s), Y = Math.ceil(h / s), Z = Math.ceil(d / s);
    for (let j = -Y; j <= Y; j++) for (let i = -X; i <= X; i++) for (let l = -Z; l <= Z; l++) {
      const x = i * s, y = j * s, z = l * s, g = at(x, y, z);
      if (g < 0 || (at(x + s, y, z) >= 0 && at(x - s, y, z) >= 0 && at(x, y + s, z) >= 0 && at(x, y - s, z) >= 0 && at(x, y, z + s) >= 0 && at(x, y, z - s) >= 0)) continue;
      k++; out?.(x, y, z, s * .91, s * .91, s * .91, g);
    }
    return k;
  };
  let s = .08; while (skin(s) > n) s *= 1.045;
  skin(s, put);
}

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
  /* A magnifying glass over a short document */
  lens(n, put) {
    const tube = 9, page = 66, ring = Math.floor((n - page) * .68 / tube), grip = n - page - ring * tube;
    for (let i = 0; i < ring; i++) for (let j = 0; j < tube; j++) { const a = i / ring * 6.28319, b = j / tube * 6.28319, R = 1.12 + Math.cos(b) * .13; put(Math.cos(a) * R - .35, Math.sin(a) * R + .35, Math.sin(b) * .13, .11, .11, .11, j === 4 ? .7 : 0); }
    for (let i = 0; i < grip; i++) { const t = Math.floor(i / 6) / (grip / 6), a = i % 6 / 6 * 6.28319, k = 1.3 + t * 1.25, q = Math.cos(a) * .13; put(k * .707 + q * .707 - .35, -k * .707 + q * .707 + .35, Math.sin(a) * .13, .125, .125, .125, 0); }
    const w = 11; for (let i = 0; i < page; i++) { const c = i % w, y = Math.floor(i / w), ends = [11, 7, 9, 5, 10, 8][y % 6]; put((c - 5) * .125 - .35, .35 + .52 - y * .2, -.1, c < ends ? .11 : 0, .1, .1, y % 3 === 0 ? 1 : .3); }
  },
  /* Half a building, with the next blocks on their way down */
  tower(n, put, r) {
    const k = Math.round(Math.cbrt(n)), s = 2 / k, c = (k - 1) / 2;
    for (let i = 0; i < k * k * k; i++) { const x = i % k - c, z = Math.floor(i / k) % k - c, y = Math.floor(i / k / k), done = y < k * .5 || (y < k * .62 && x + z < 0), up = done ? 0 : .25 + (y - k * .5) * .08 + r() * .45; put(x * s * (done ? 1 : 1.12), (y - c) * s - .35 + up, z * s * (done ? 1 : 1.12), done || r() < .5 ? s * .9 : 0, s * .9, s * .9, done ? (r() < .07 ? 1 : 0) : r() < .3 ? 1 : 0); }
  },
  rocket(n, put, r) {
    const round = 18, rows = Math.floor(n * .58 / round), fins = Math.floor(n * .17 / 4) * 4, fire = n - rows * round - fins;
    for (let y = 0; y < rows; y++) for (let j = 0; j < round; j++) { const t = y / (rows - 1), a = (j + y % 2 * .5) / round * 6.28319, R = t < .62 ? .56 + Math.sin(t / .62 * 3.14159) * .1 : .56 * Math.sqrt(Math.max(0, 1 - Math.pow((t - .62) / .38, 1.7))), w = Math.max(.05, R * .32), window = Math.abs(t - .6) < .07 && Math.cos(a - .9) > .72; put(Math.cos(a) * R, -.85 + t * 2.9, Math.sin(a) * R, w, 2.9 / rows * .92, w, window ? 1 : Math.abs(t - .2) < .03 ? .8 : 0); }
    for (let i = 0; i < fins; i++) { const a = i % 4 / 4 * 6.28319 + .4, m = Math.floor(i / 4), col = m % 5, row = Math.floor(m / 5), R = .66 + col * .125; put(Math.cos(a) * R, -.62 - row * .125 - col * .1, Math.sin(a) * R, .115, .115, .115, col === 4 ? .7 : 0); }
    for (let i = 0; i < fire; i++) { const t = i / fire, a = r() * 6.28319, R = r() * .42 * (1 - t * .75), s = .13 * (1 - t * .6); put(Math.cos(a) * R, -1.02 - t * 1.15, Math.sin(a) * R, s, s, s, 1); }
  },
  globe(n, put) {
    const all: number[] = []; for (let i = 0; i < 2000; i++) if (parseInt(LAND[i >> 2], 16) >> (3 - i % 4) & 1) all.push(i);
    const every = Math.max(1, all.length / n);
    for (let k = 0; k < all.length / every; k++) { const i = all[Math.floor(k * every)], y = 1 - (i + .5) / 1000, q = Math.sqrt(1 - y * y), a = i * 2.399963, x = Math.cos(a) * q, z = Math.sin(a) * q, lat = Math.asin(y) * 57.3, lon = Math.atan2(x, z) * 57.3, india = lat > 7 && lat < 34 && lon > 69 && lon < 90, s = india ? .12 : .085; put(x * 1.85, y * 1.85, z * 1.85, s, s, s, india ? 1.3 : k % 9 === 0 ? .55 : .06); }
  },
  /* A word in blocks. Push it with the pointer. */
  hello(n, put) {
    const px: [number, number][] = []; HELLO.forEach((l, y) => [...l].forEach((c, x) => { if (c === '1') px.push([x, y]); })); const cell = .168, deep = n / px.length >= 8 ? 2 : 1, s = cell / 2;
    px.forEach(([x, y], i) => { for (let j = 0; j < 4 * deep; j++) put((x - 14) * cell + (j % 2 - .5) * s, (3 - y) * cell + ((j >> 1) % 2 - .5) * s, ((j >> 2) - .5) * s * 1.2, s * .9, s * .9, s * (deep === 2 ? 1.05 : 1.9), i % 6 === 0 ? 1 : .12); });
  },
  /* A floor of blocks. Blocks.tsx sends rings through it. */
  wave(n, put) { const k = Math.floor(Math.sqrt(n)), s = 5.4 / k; for (let i = 0; i < k * k; i++) { const x = (i % k - (k - 1) / 2) * s, z = (Math.floor(i / k) - (k - 1) / 2) * s; put(x, 0, z, s * .88, s * 1.5, s * .88, 0); } },
  check: (n, put) => solid(n, put, [1.8, 1.8, .4], (x, y, z) => Math.min(line(x, y, -.72, .02, -.2, -.5), line(x, y, -.2, -.5, .8, .6)) < .2 && Math.abs(z) < .24 ? 1 : Math.hypot(Math.hypot(x, y) - 1.5, z) < .19 ? 0 : -1),
  /* A cut stone with eight sides */
  gem: (n, put) => solid(n, put, [1.9, 1.7, 1.9], (x, y, z) => { const a = Math.atan2(z, x), side = Math.PI / 4, f = Math.abs(((a % side) + side) % side - side / 2), R = Math.hypot(x, z) * Math.cos(f), max = y < .35 ? (y + 1.55) / 1.9 * 1.7 : 1.7 - (y - .35) / .6 * .7; return y > .95 || y < -1.55 || R > max ? -1 : y > .86 || (f > side / 2 - .09 && R > .3) || Math.abs(y - .35) < .06 ? .8 : 0; }),
  cap: (n, put) => solid(n, put, [1.8, 1.3, 1.8], (x, y, z) => Math.hypot(x - 1.32, z) < .09 && y > -.75 && y < .5 ? .9 : Math.hypot(x - 1.32, y + .85, z) < .19 ? 1 : Math.abs(x) + Math.abs(z) < 1.75 && y > .3 && y < .52 ? (Math.hypot(x, z) < .17 ? 1 : 0) : Math.hypot(x, z) < .86 && y > -.5 && y <= .3 ? (y < -.36 ? .7 : 0) : -1),
  car: (n, put) => solid(n, put, [2.1, 1.2, 1], (x, y, z) => { const wheel = Math.min(Math.hypot(x - 1.12, y + .55), Math.hypot(x + 1.12, y + .55)), Z = Math.abs(z); if (wheel < .4 && Z > .5 && Z < .92) return wheel < .15 ? 1 : 0; if (wheel < .47 && Z > .45) return -1; if (y > -.55 && y < .08 && Math.abs(x) < 1.95 && Z < .82) return Math.abs(x) > 1.8 && y > -.3 && y < -.05 && Z > .4 ? 1 : 0; return y >= .08 && y < .74 && Math.abs(x + .15) < 1.2 - (y - .08) * .75 && Z < .72 ? (y > .18 && y < .56 && Math.abs(x + .12) > .1 ? .55 : 0) : -1; }),
  bag: (n, put) => solid(n, put, [1.3, 1.7, .7], (x, y, z) => { const ring = Math.hypot(x, y - .55); if (y > .5 && ring > .42 && ring < .62 && Math.abs(Math.abs(z) - .3) < .12) return .6; if (y > .55 || y < -1.35 || Math.abs(z) > .48 || Math.abs(x) > 1.12 - (y + 1.35) * .1) return -1; return z > .3 && Math.abs(Math.hypot(x, y + .15) - .5) < .1 && y < -.2 ? 1 : 0; }),
  house: (n, put) => solid(n, put, [1.8, 1.6, 1.3], (x, y, z) => { if (Math.abs(x - .85) < .17 && Math.abs(z + .3) < .17 && y > .4 && y < 1.35) return 0; if (y > .15 && y < 1.42 && Math.abs(z) < 1.1) return Math.abs(x) < 1.6 * (1 - (y - .15) / 1.3) ? (y < .28 ? .5 : 0) : -1; if (Math.abs(x) > 1.2 || Math.abs(z) > .92 || y < -1.25 || y > .15) return -1; return z > .6 && ((Math.abs(x) < .25 && y < -.35) || (Math.abs(Math.abs(x) - .75) < .22 && y > -.65 && y < -.2)) ? 1 : 0; }),
  ask: (n, put) => solid(n, put, [1.2, 1.8, .4], (x, y, z) => { const a = Math.atan2(y - .75, x), arc = a > -.87 ? Math.abs(Math.hypot(x, y - .75) - .72) : 9, d = Math.min(arc, Math.hypot(x + .72, y - .75), line(x, y, .46, .2, 0, -.25), line(x, y, 0, -.25, 0, -.62)); return Math.hypot(x, y + 1.3, z) < .32 ? 1 : d < .25 && Math.abs(z) < .28 ? (z > .16 && d < .1 ? .7 : 0) : -1; }),
  /* An open book, seen from the front */
  book: (n, put) => solid(n, put, [1.95, 1.3, .8], (x, y, z) => { const X = Math.abs(x), front = Math.sin(Math.min(1, X / 1.8) * 2.4) * .42 - .1; if (X < .05 || X > 1.8 || Math.abs(y) > 1.15 || z > front || z < front - .34) return -1; const row = Math.floor((1.15 - y) / .19); return z > front - .14 && X > .32 && X < (row % 4 === 3 ? 1 : 1.5) && row % 2 === 1 ? (row === 1 ? 1 : .45) : 0; }),
  letter: (n, put) => solid(n, put, [2, 1.5, .5], (x, y, z) => { if (Math.hypot(x - 1.55, y - 1, z - .1) < .36) return 1; if (Math.abs(x) > 1.7 || Math.abs(y) > 1.1) return -1; const v = Math.abs(y - (Math.abs(x) * .7 - .12)) < .13 && y < 1.05; return z > -.2 && z < (v ? .32 : .16) ? (v && z > .1 ? .75 : 0) : -1; }),
  helix(n, put) {
    const rungs = 22, per = 7, strand = Math.floor((n - rungs * per) / 2);
    for (let i = 0; i < strand * 2; i++) { const t = Math.floor(i / 2) / strand, a = t * 13 + (i % 2) * Math.PI, w = .1; put(Math.cos(a) * .95 + Math.sin(i * 2.1) * .06, (t - .5) * 3.7, Math.sin(a) * .95 + Math.cos(i * 1.7) * .06, w, w, w, i % 11 === 0 ? 1 : 0); }
    for (let k = 0; k < rungs; k++) { const t = (k + .5) / rungs, a = t * 13; for (let j = 0; j < per; j++) { const q = (j + 1) / (per + 1) * 2 - 1; put(Math.cos(a) * .95 * q, (t - .5) * 3.7, Math.sin(a) * .95 * q, .05, .05, .05, j === 3 ? 1 : .25); } }
  },
};

export type AnyShape = ShapeName | `word:${string}`;
/** Any word, in any script the visitor's device can draw. The largest size that fits the number of blocks wins. */
function word(text: string, n: number, put: Put) {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); if (!c) return;
  let px: [number, number][] = [], best = px;
  for (let size = 8; size <= 40; size++) {
    const font = `800 ${size}px "Archivo Variable", Arial, "Noto Sans", sans-serif`; c.canvas.width = 900; c.canvas.height = 90; c.font = font; c.textBaseline = 'middle'; c.letterSpacing = '1px'; const w = Math.min(900, Math.ceil(c.measureText(text).width) + 8); c.fillText(text, 4, 45);
    const d = c.getImageData(0, 0, w, 90).data; px = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 125) px.push([(i >> 2) % w, Math.floor((i >> 2) / w)]);
    if (px.length > n) break; best = px;
  }
  if (!best.length) return;
  const xs = best.map(p => p[0]), ys = best.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), t = Math.min(...ys), u = Math.max(...ys), s = Math.min(4.9 / (b - a + 1), 1.7 / (u - t + 1)), deep = Math.min(4, Math.floor(n / best.length));
  /* Columns first, so the word is written from left to right */
  best.sort((p, q) => p[0] - q[0] || p[1] - q[1]).forEach(([x, y], i) => { for (let j = 0; j < deep; j++) put((x - (a + b) / 2) * s, ((t + u) / 2 - y) * s, (j - (deep - 1) / 2) * s, s * .9, s * .9, s * .9 * (deep === 1 ? 2.2 : 1), i % 6 === 0 ? 1 : .34); });
}

const cache = new Map<string, Float32Array>();
export function shape(name: AnyShape, n: number): Float32Array {
  const key = name + n, old = cache.get(key); if (old) return old;
  const out = new Float32Array(n * STRIDE); let i = 0; // blocks that a shape does not need stay at size 0
  const put: Put = (x, y, z, w, h = w, d = w, g = 0) => { if (i < n) out.set([x, y, z, w, h, d, g], i++ * STRIDE); };
  if (name.startsWith('word:')) { word(name.slice(5), n, put); if (cache.size > 60) cache.clear(); } else build[name as ShapeName](n, put, rand(7));
  cache.set(key, out); return out;
}
