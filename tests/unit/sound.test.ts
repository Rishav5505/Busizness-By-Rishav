import { afterEach, describe, expect, it, vi } from 'vitest';
import { hearWords } from '@/lib/call/model';
import { createListener, toWav } from '@/lib/call/sound';

const rate = 48_000, piece = (level: number) => Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 7) * level * 1.41);
const feed = (l: ReturnType<typeof createListener>, level: number, seconds: number) => { let out: Float32Array | null = null; for (let t = 0; t < seconds; t += 1024 / rate) out = l.feed(piece(level)) ?? out; return out; };
describe('listening without taps', () => {
  it('returns a sentence after a pause, with short breaks inside it', () => { const l = createListener(rate); expect(feed(l, .003, 2)).toBeNull(); expect(feed(l, .08, 1)).toBeNull(); expect(feed(l, .003, .6)).toBeNull(); expect(feed(l, .08, .8)).toBeNull(); const x = feed(l, .003, 1.3)!; expect(x.length / rate).toBeGreaterThan(3); expect(x.length / rate).toBeLessThan(4.2); expect(l.speaking).toBe(false); });
  it('ignores a click and steady noise', () => { const l = createListener(rate); feed(l, .003, 1); expect(feed(l, .2, .03)).toBeNull(); expect(feed(l, .003, 2)).toBeNull(); expect(feed(createListener(rate), .006, 5)).toBeNull(); const fan = createListener(rate); expect(feed(fan, .02, 3)).toBeNull(); expect(feed(fan, .2, 1)).toBeNull(); expect(feed(fan, .02, 1.3)).not.toBeNull(); });
  it('makes a 16 kHz file', () => { const v = new DataView(toWav(new Float32Array(rate), rate)); expect(v.getUint32(24, true)).toBe(16_000); expect(v.byteLength).toBe(44 + 32_000); });
});
describe('writing down speech', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  it('reads the text, and says so when the model does not answer', async () => { vi.stubEnv('GEMINI_API_KEY', 'test'); vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"text":" नमस्ते "}' }] } }] }) }))); expect(await hearWords(Buffer.alloc(8), 'hi')).toBe('नमस्ते'); const log = vi.spyOn(console, 'error').mockImplementation(() => {}); vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 429 }))); expect(await hearWords(Buffer.alloc(8), 'hi')).toBeNull(); log.mockRestore(); });
});
