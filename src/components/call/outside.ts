import type { Lang } from '@/lib/call/types';
import { createOpenEar } from './openEar';

/** A natural voice for lines that were not recorded. The server makes it when GEMINI_API_KEY is set. Returns false when there is none. */
export async function outsideVoice(v: { part: string; whole: string; n: number; lang: Lang; sign?: string }, play: (src: string) => Promise<void>): Promise<boolean> {
  if (!v.sign) return false;
  try { const r = await fetch('/api/voice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: v.whole, n: v.n, sign: v.sign }) }); if (!r.ok) return false; const src = URL.createObjectURL(await r.blob()); try { await play(src); } finally { URL.revokeObjectURL(src); } return true; } catch { return false; }
}
export const outsideStop = () => {};
/** Another way to listen, for places with their own microphone rules. It opens only from a tap, so the caller taps before each turn, unless it is free. */
export type OutsideEar = { /** true when it needs one tap for the whole call */ free?: boolean; close?(): void; unlock(lang: Lang): Promise<string>; start(lang: Lang, on: { partial(t: string): void; done(t: string): void; fail(why: string): void }): void; finish(): void; stop(): void };
let own: OutsideEar | null = null, broken = false;
/** iPhones, iPads, Safari and browsers without their own listening */
const needsOwn = () => { const n = navigator, w = window as unknown as Record<string, unknown>; return /iPhone|iPad|iPod/.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && (n.maxTouchPoints > 1 || !/Chrome|Chromium|Edg|Firefox/.test(n.userAgent))) || !(w.SpeechRecognition ?? w.webkitSpeechRecognition); };
/** The page allows this only when the server can turn sound into text */
export function allowOpenMic(yes: boolean, audio: () => AudioContext | null) { own?.close?.(); broken = false; own = yes && 'AudioWorkletNode' in window && needsOwn() ? createOpenEar(audio, () => { own = null; broken = true; }) : null; }
export const outsideEar = (): OutsideEar | null => own;
/** True when each turn needs a tap */
export const tapEachTurn = () => { const e = outsideEar(); return broken || Boolean(e && !e.free); };
/** What to do when the microphone stays closed */
export const micHelp = (why: string) => why === 'audio-capture' ? 'No microphone was found. Connect one, or choose it in the sound settings of your device, then try again.'
  : why === 'busy' ? 'Listening without taps is not possible right now. Tap the blue button before you speak, or type.'
  : why === 'network' ? 'This browser could not reach its speech service. Check the connection, or open this page in Chrome, Edge or Safari.'
  : 'Tap the lock or the settings sign next to the page address, allow the microphone, then try again. Pages opened inside WhatsApp, Instagram or Facebook often block it, so open this page in Chrome or Safari.';
