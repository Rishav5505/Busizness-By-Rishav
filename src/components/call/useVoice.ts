'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recording } from '@/lib/call/recorded';
import { JOIN, type Lang } from '@/lib/call/types';
import { outsideEar, outsideStop, outsideVoice } from './outside';

/* The browser's own speech tools. They cost nothing and need no key. */
type Heard = { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>; resultIndex: number };
type Ear = { lang: string; interimResults: boolean; continuous: boolean; onresult: ((e: Heard) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null; onstart: (() => void) | null; start(): void; stop(): void; abort(): void };
const earMaker = () => { const w = window as unknown as { SpeechRecognition?: new () => Ear; webkitSpeechRecognition?: new () => Ear }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
const BLOCKS = ['language-not-supported', 'not-allowed', 'service-not-allowed', 'audio-capture', 'network'];
export const canHear = () => Boolean(earMaker() ?? outsideEar());

/** One sentence from what the browser heard. Android repeats the whole sentence so far in every result, so there only the last one counts. */
export function heardText(results: ArrayLike<ArrayLike<{ transcript: string }>>, android = false): string {
  const all = Array.from(results, r => (r[0]?.transcript ?? '').trim()).filter(Boolean); if (android) return all.at(-1) ?? '';
  return all.reduce((a, t) => t.toLowerCase().startsWith(a.toLowerCase()) ? t : `${a} ${t}`, '');
}

const HER = /female|woman|swara|kalpana|heera|ananya|aarohi|kavya|neerja|lekha|veena|isha|samantha|zira|aria|jenny|susan|karen|moira|tessa|sonia|libby|google (हिन्दी|हिंदी|uk english female|us english)/i, HIM = /\bmale|madhur|hemant|prabhat|ravi|rishi|david|mark|guy|daniel|george|ryan|alex|fred|thomas|james/i;
/** A woman's voice in the right language, Indian English first. Devices name their voices differently, so this is a best guess. */
export function chooseVoice<V extends { name: string; lang: string }>(all: V[], lang: Lang): V | undefined {
  const score = (v: V) => { const l = v.lang.replace('_', '-').toLowerCase(), base = lang === 'hi' ? (l.startsWith('hi') ? 100 : 0) : l === 'en-in' ? 70 : l.startsWith('en') ? 50 : 0; return base && base + (/\bmale/i.test(v.name) && !/female/i.test(v.name) ? -40 : HER.test(v.name) ? 40 : HIM.test(v.name) ? -40 : 0) + (/natural|neural|google|enhanced|premium/i.test(v.name) ? 6 : 0); };
  return all.map(v => ({ v, s: score(v) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s)[0]?.v;
}
/** Long speech is cut into sentences, because some browsers stop in the middle of a long one */
export const pieces = (s: string) => (s.match(/[^.!?।]+[.!?।]*(?:\s|$)|.+/g) ?? [s]).reduce<string[]>((a, x) => { if (a.length && (a[a.length - 1] + x).length < 140) a[a.length - 1] += x; else a.push(x); return a; }, []).map(x => x.trim()).filter(Boolean);

/** Phones let a page speak only after a tap, so the tap on the call button starts the voice with silence */
let speaker: HTMLAudioElement | null = null, bell: AudioContext | null = null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
export function prime() { if ('AudioContext' in window) { try { bell ??= new AudioContext(); bell.resume().catch(() => {}); } catch { /* no sound */ } } speaker ??= new Audio(); speaker.src = SILENCE; speaker.play().catch(() => {}); if (!('speechSynthesis' in window)) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
export const audio = () => bell;
/** Two soft rings, made in the browser */
export function ringTone(on: boolean) {
  if (!on || !bell) return; try { const a = bell, out = a.createGain(); out.gain.value = .07; out.connect(a.destination);
    [0, .38, 1.15, 1.53].forEach(t => [440, 480].forEach(hz => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0, a.currentTime + t); g.gain.linearRampToValueAtTime(1, a.currentTime + t + .03); g.gain.setValueAtTime(1, a.currentTime + t + .25); g.gain.linearRampToValueAtTime(0, a.currentTime + t + .31); o.connect(g).connect(out); o.start(a.currentTime + t); o.stop(a.currentTime + t + .33); })); } catch { /* no sound */ }
}

export function useVoice() {
  const ear = useRef<Ear | null>(null), run = useRef(0), latest = useRef<(text: string) => void>(() => {}), again = useRef<(l: Lang) => void>(() => {}), [hearing, setHearing] = useState(false), [talking, setTalking] = useState(false), [partial, setPartial] = useState(''), [trouble, setTrouble] = useState<'' | 'blocked' | 'quiet'>(''), [why, setWhy] = useState(''), quiet = useRef(0), tries = useRef(0), clock = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Sets what happens with a finished sentence */
  const hear = useCallback((f: (text: string) => void) => { latest.current = f; }, []);
  const deaf = useCallback(() => { clearTimeout(clock.current); outsideEar()?.stop(); const e = ear.current; ear.current = null; if (e) { e.onend = e.onresult = e.onerror = null; try { e.abort(); } catch { /* already stopped */ } } setHearing(false); setPartial(''); }, []);
  const hush = useCallback(() => { run.current++; speaker?.pause(); outsideStop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); setTalking(false); }, []);
  const block = useCallback((reason: string) => { setHearing(false); setPartial(''); setWhy(reason); setTrouble('blocked'); }, []);
  /** Call this from a tap. Browsers show the microphone question only then. */
  const unlock = useCallback((lang: Lang) => new Promise<void>(ok => {
    setTrouble(''); setWhy(''); const other = outsideEar(); if (other) { other.unlock(lang).then(bad => { if (bad) block(bad); ok(); }); return; }
    const Make = earMaker(); if (!Make) return ok(); const e = new Make(); let over = false; const end = (bad = '') => { if (over) return; over = true; clearTimeout(limit); e.onstart = e.onerror = e.onend = null; try { e.abort(); } catch { /* already stopped */ } if (bad) block(bad); ok(); }, limit = setTimeout(end, 20_000);
    e.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; e.interimResults = true; e.continuous = false; e.onresult = null; e.onstart = () => end(); e.onend = () => end(); e.onerror = x => end(BLOCKS.includes(x.error) ? x.error : ''); try { e.start(); } catch { end(); }
  }), [block]);
  const listen = useCallback((lang: Lang) => {
    deaf(); setTrouble(''); setWhy(''); const other = outsideEar();
    if (other) { setHearing(true); other.start(lang, { partial: setPartial, done: t => { setHearing(false); setPartial(''); if (t.trim()) latest.current(t.trim()); else setTrouble('quiet'); }, fail: block }); return; }
    const Make = earMaker(); if (!Make) return; const e = new Make(); ear.current = e; e.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; e.interimResults = true; e.continuous = false; let said = '', halt = false; const android = /Android/i.test(navigator.userAgent);
    /* Some phones never say that the caller has finished, so a pause ends the sentence here */
    const end = () => { try { e.stop(); } catch { /* already stopped */ } clock.current = setTimeout(() => { if (ear.current === e) { try { e.abort(); } catch { /* already stopped */ } e.onend?.(); } }, 900); }, pause = (ms: number) => { clearTimeout(clock.current); clock.current = setTimeout(end, ms); };
    e.onstart = () => pause(11_000);
    e.onresult = r => { const t = heardText(r.results, android); if (!t || t === said) return; said = t; setPartial(t); pause(1700); };
    e.onerror = x => { if (x.error === 'network' && tries.current++ < 2) return; if (BLOCKS.includes(x.error)) { halt = true; block(x.error); } };
    /* Some phones end without a final result, so the last guess counts too */
    e.onend = () => { if (ear.current !== e) return; ear.current = null; clearTimeout(clock.current); setHearing(false); setPartial(''); if (said) { quiet.current = tries.current = 0; latest.current(said); } else if (!halt) { if (++quiet.current < 4) again.current(lang); else { quiet.current = 0; setTrouble('quiet'); } } };
    /* A phone may need a moment to let go of the last recording */
    try { e.start(); setHearing(true); } catch { ear.current = null; if (tries.current++ < 2) clock.current = setTimeout(() => again.current(lang), 350); else { tries.current = 0; block('not-allowed'); } }
  }, [block, deaf]);
  /** The caller is done with the sentence */
  const finish = useCallback(() => { const other = outsideEar(); if (other) other.finish(); else try { ear.current?.stop(); } catch { /* already stopped */ } }, []);
  useEffect(() => { again.current = listen; }, [listen]);
  /** Says a text and then calls done. Recorded lines come first, then the natural voice of the server, then the voice of the device. */
  const speak = useCallback((text: string, lang: Lang, silent: boolean, sign: string | undefined, done: () => void) => {
    deaf(); hush(); const me = run.current, gone = () => me !== run.current, wait = (ms: number) => new Promise<void>(ok => setTimeout(ok, ms)); setTalking(true);
    const play = (src: string) => new Promise<void>((ok, no) => { const a = speaker ??= new Audio(); a.onended = () => ok(); a.onpause = () => { if (gone()) ok(); }; a.onerror = () => no(new Error('sound')); a.src = src; a.play().catch(no); });
    const device = (t: string) => new Promise<void>(ok => {
      let guard = setTimeout(ok, 4000); if (!('speechSynthesis' in window)) return; const voice = chooseVoice(speechSynthesis.getVoices(), lang), all = pieces(t);
      all.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.lang = lang === 'hi' ? 'hi-IN' : voice?.lang ?? 'en-IN'; if (voice) u.voice = voice; u.pitch = voice && HER.test(voice.name) ? 1.02 : 1.12; u.rate = .96; u.onstart = () => { clearTimeout(guard); guard = setTimeout(ok, 5000 + p.length * 140); }; u.onend = u.onerror = () => { if (i === all.length - 1) { clearTimeout(guard); ok(); } }; speechSynthesis.speak(u); });
    });
    (async () => {
      const parts = text.split(JOIN).map(x => x.trim()).filter(Boolean); if (silent) await wait(Math.min(6000, 900 + text.length * 28));
      else for (const [i, p] of parts.entries()) { if (gone()) return; const src = recording(lang, p); if (src) try { await play(src); if (i < parts.length - 1) await wait(140); continue; } catch { /* the next voice tries */ } if (gone()) return; if (!(await outsideVoice({ part: p, whole: text, n: i, lang, sign }, play)) && !gone()) await device(p); }
      if (!gone()) { setTalking(false); done(); }
    })();
  }, [deaf, hush]);
  useEffect(() => { if ('speechSynthesis' in window) speechSynthesis.getVoices(); return () => { hush(); deaf(); }; }, [hush, deaf]);
  return useMemo(() => ({ hearing, talking, partial, trouble, why, hear, unlock, listen, finish, speak, hush, deaf }), [hearing, talking, partial, trouble, why, hear, unlock, listen, finish, speak, hush, deaf]);
}
