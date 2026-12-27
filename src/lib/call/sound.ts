/** Decides when somebody starts and stops speaking. Feed it pieces of sound; it returns the whole sentence once, after a pause. */
export type Listener = { feed(x: Float32Array): Float32Array | null; end(): Float32Array | null; readonly speaking: boolean };
export function createListener(rate: number, pause = 1.05, longest = 20): Listener {
  let floor = .004, kept: Float32Array[] = [], seconds = 0, loud = 0, quiet = 0, run = 0, on = false, peak = 0, age = 0;
  const reset = () => { kept = []; seconds = loud = quiet = run = peak = 0; on = false; };
  const take = () => { const good = on && loud >= .22, out = new Float32Array(kept.reduce((n, k) => n + k.length, 0)); let at = 0; for (const k of kept) { out.set(k, at); at += k.length; } reset(); return good ? out : null; };
  return {
    get speaking() { return on; },
    end: take,
    feed(x) {
      const t = x.length / rate; let sum = 0; for (const v of x) sum += v * v; const level = Math.sqrt(sum / x.length); age += t; if (age < .3) floor = Math.min(.02, age === t ? level : Math.min(floor, level)); // learns how loud the room is
      if (on) peak = Math.max(peak * (1 - t * .15), level); const high = level > Math.max(.009, floor * (on ? 2.2 : 3), peak * .16);
      if (!on) floor += (Math.min(level, .05) - floor) * (level < floor ? .3 : .03);
      kept.push(x); seconds += t; run = high ? run + t : 0; if (high) { loud += t; quiet = 0; } else quiet += t;
      if (!on) { if (run >= .08) { on = true; loud = run; } else { while (seconds > .45 && kept.length > 1) { seconds -= kept[0].length / rate; kept.shift(); } return null; } }
      return quiet >= pause || seconds >= longest ? take() : null;
    },
  };
}
/** 16 kHz mono WAV, small enough to send over a slow phone connection */
export function toWav(x: Float32Array, rate: number, to = 16_000): ArrayBuffer {
  const step = Math.max(1, rate / to), out = Math.round(rate / step), n = Math.floor(x.length / step), b = new ArrayBuffer(44 + n * 2), v = new DataView(b), word = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  word(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); word(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, out, true); v.setUint32(28, out * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); word(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const a = Math.floor(i * step), z = Math.max(a + 1, Math.floor((i + 1) * step)); let s = 0; for (let j = a; j < z; j++) s += x[j]; v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s / (z - a))) * 32767, true); }
  return b;
}
