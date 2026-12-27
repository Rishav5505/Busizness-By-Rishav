import type { Lang } from '@/lib/call/types';

/** A natural voice for lines that were not recorded. The server makes it when GEMINI_API_KEY is set. Returns false when there is none. */
export async function outsideVoice(v: { part: string; whole: string; n: number; lang: Lang; sign?: string }, play: (src: string) => Promise<void>): Promise<boolean> {
  if (!v.sign) return false;
  try { const r = await fetch('/api/voice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: v.whole, n: v.n, sign: v.sign }) }); if (!r.ok) return false; const src = URL.createObjectURL(await r.blob()); try { await play(src); } finally { URL.revokeObjectURL(src); } return true; } catch { return false; }
}
export const outsideStop = () => {};
/** A second way to listen, for places where the browser's own speech recognition is not allowed. None by default. */
export type OutsideEar = { start(on: { partial(t: string): void; done(t: string): void; fail(): void }): void; stop(): void };
export const outsideEar = (): OutsideEar | null => null;
