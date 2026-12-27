import type { Lang } from '@/lib/call/types';

/** A natural voice for lines that were not recorded. The server makes it when GEMINI_API_KEY is set. Returns false when there is none. */
export async function outsideVoice(v: { part: string; whole: string; n: number; lang: Lang; sign?: string }, play: (src: string) => Promise<void>): Promise<boolean> {
  if (!v.sign) return false;
  try { const r = await fetch('/api/voice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: v.whole, n: v.n, sign: v.sign }) }); if (!r.ok) return false; const src = URL.createObjectURL(await r.blob()); try { await play(src); } finally { URL.revokeObjectURL(src); } return true; } catch { return false; }
}
export const outsideStop = () => {};
/** Another way to listen, for places with their own microphone rules. It opens only from a tap, so the caller taps before each turn. None by default. */
export type OutsideEar = { unlock(lang: Lang): Promise<string>; start(lang: Lang, on: { partial(t: string): void; done(t: string): void; fail(why: string): void }): void; finish(): void; stop(): void };
export const outsideEar = (): OutsideEar | null => null;
/** What to do when the microphone stays closed */
export const micHelp = (why: string) => why === 'audio-capture' ? 'No microphone was found. Connect one, or choose it in the sound settings of your device, then try again.'
  : why === 'network' ? 'This browser could not reach its speech service. Check the connection, or open this page in Chrome, Edge or Safari.'
  : 'Tap the lock or the settings sign next to the page address, allow the microphone, then try again. Pages opened inside WhatsApp, Instagram or Facebook often block it, so open this page in Chrome or Safari.';
