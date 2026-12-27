'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recording } from '@/lib/call/recorded';
import { JOIN, type Lang } from '@/lib/call/types';
import { outsideEar, outsideStop, outsideVoice } from './outside';

/* The browser's own speech tools. They cost nothing and need no key. */
type Heard = { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>; resultIndex: number };
type Ear = { lang: string; interimResults: boolean; continuous: boolean; onresult: ((e: Heard) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null; start(): void; abort(): void };
const earMaker = () => { const w = window as unknown as { SpeechRecognition?: new () => Ear; webkitSpeechRecognition?: new () => Ear }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
export const canHear = () => Boolean(earMaker() ?? outsideEar());

const HER = /female|woman|swara|kalpana|heera|ananya|aarohi|kavya|neerja|lekha|veena|isha|samantha|zira|aria|jenny|susan|karen|moira|tessa|sonia|libby|google (हिन्दी|हिंदी|uk english female|us english)/i, HIM = /\bmale|madhur|hemant|prabhat|ravi|rishi|david|mark|guy|daniel|george|ryan|alex|fred|thomas|james/i;
/** A woman's voice in the right language, Indian English first. Devices name their voices differently, so this is a best guess. */
export function chooseVoice<V extends { name: string; lang: string }>(all: V[], lang: Lang): V | undefined {
  const score = (v: V) => { const l = v.lang.replace('_', '-').toLowerCase(), base = lang === 'hi' ? (l.startsWith('hi') ? 100 : 0) : l === 'en-in' ? 70 : l.startsWith('en') ? 50 : 0; return base && base + (/\bmale/i.test(v.name) && !/female/i.test(v.name) ? -40 : HER.test(v.name) ? 40 : HIM.test(v.name) ? -40 : 0) + (/natural|neural|google|enhanced|premium/i.test(v.name) ? 6 : 0); };
  return all.map(v => ({ v, s: score(v) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s)[0]?.v;
}
/** Long speech is cut into sentences, because some browsers stop in the middle of a long one */
export const pieces = (s: string) => (s.match(/[^.!?।]+[.!?।]*(?:\s|$)|.+/g) ?? [s]).reduce<string[]>((a, x) => { if (a.length && (a[a.length - 1] + x).length < 140) a[a.length - 1] += x; else a.push(x); return a; }, []).map(x => x.trim()).filter(Boolean);

/** Phones let a page speak only after a tap, so the tap on the call button starts the voice with silence */
let speaker: HTMLAudioElement | null = null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
export function prime() { speaker ??= new Audio(); speaker.src = SILENCE; speaker.play().catch(() => {}); if (!('speechSynthesis' in window)) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
/** Two soft rings, made in the browser */
export function ringTone(on: boolean) {
  if (!on || !('AudioContext' in window)) return; try { const a = new AudioContext(), out = a.createGain(); out.gain.value = .07; out.connect(a.destination);
    [0, .38, 1.15, 1.53].forEach(t => [440, 480].forEach(hz => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0, a.currentTime + t); g.gain.linearRampToValueAtTime(1, a.currentTime + t + .03); g.gain.setValueAtTime(1, a.currentTime + t + .25); g.gain.linearRampToValueAtTime(0, a.currentTime + t + .31); o.connect(g).connect(out); o.start(a.currentTime + t); o.stop(a.currentTime + t + .33); })); setTimeout(() => a.close(), 2300); } catch { /* no sound */ }
}

export function useVoice() {
  const ear = useRef<Ear | null>(null), run = useRef(0), latest = useRef<(text: string) => void>(() => {}), again = useRef<(l: Lang) => void>(() => {}), [hearing, setHearing] = useState(false), [talking, setTalking] = useState(false), [partial, setPartial] = useState(''), [trouble, setTrouble] = useState<'' | 'blocked' | 'quiet'>(''), quiet = useRef(0), refused = useRef(false);
  /** Sets what happens with a finished sentence */
  const hear = useCallback((f: (text: string) => void) => { latest.current = f; }, []);
  const deaf = useCallback(() => { outsideEar()?.stop(); const e = ear.current; ear.current = null; if (e) { e.onend = e.onresult = e.onerror = null; try { e.abort(); } catch { /* already stopped */ } } setHearing(false); setPartial(''); }, []);
  const hush = useCallback(() => { run.current++; speaker?.pause(); outsideStop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); setTalking(false); }, []);
  const listen = useCallback((lang: Lang) => {
    const Make = earMaker(), other = outsideEar(); deaf(); setTrouble('');
    /* The second ear takes over where the first one is missing or refused */
    const second = () => { if (!other) return setTrouble('blocked'); setHearing(true); other.start({ partial: setPartial, done: t => { setHearing(false); setPartial(''); if (t.trim()) latest.current(t.trim()); else setTrouble('quiet'); }, fail: () => { setHearing(false); setPartial(''); setTrouble('blocked'); } }); };
    if (!Make || refused.current) return second(); const e = new Make(); ear.current = e; e.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; e.interimResults = true; e.continuous = false; let got = '', halt = false;
    e.onresult = r => { let live = ''; got = ''; for (let i = 0; i < r.results.length; i++) { const t = r.results[i][0].transcript; if (r.results[i].isFinal) got += t; else live += t; } setPartial(got + live); };
    e.onerror = x => { if (x.error === 'not-allowed' || x.error === 'service-not-allowed' || x.error === 'audio-capture' || x.error === 'network') { halt = true; if (other) { refused.current = true; ear.current = null; setHearing(false); second(); } else setTrouble('blocked'); } };
    e.onend = () => { if (ear.current !== e) return; ear.current = null; setHearing(false); setPartial(''); if (got.trim()) { quiet.current = 0; latest.current(got.trim()); } else if (!halt) { if (++quiet.current < 4) again.current(lang); else { quiet.current = 0; setTrouble('quiet'); } } };
    try { e.start(); setHearing(true); } catch { ear.current = null; setTrouble('blocked'); }
  }, [deaf]);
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
  return useMemo(() => ({ hearing, talking, partial, trouble, hear, listen, speak, hush, deaf }), [hearing, talking, partial, trouble, hear, listen, speak, hush, deaf]);
}
