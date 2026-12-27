'use client';
import { ArrowUpRight, Check, Mic, MicOff, Phone, PhoneOff, SendHorizontal, Volume2, VolumeX } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { bookCall, sendMessage, type FormState } from '@/app/actions';
import { runCheck } from '@/app/check-action';
import { PANEL, tell, type Line } from '@/lib/call/brain';
import type { Card, Draft, Lang, Reply, Turn } from '@/lib/call/types';
import { cn } from '@/lib/cn';
import { Button } from '../ui/button';
import { allowOpenMic, micHelp, outsideEar, tapEachTurn } from './outside';
import { VoiceOrb } from './VoiceOrb';
import { audio, canHear, prime, ringTone, useVoice } from './useVoice';

export type CallTurn = (t: Turn, history: { from: 'you' | 'ai'; text: string }[]) => Promise<Reply | { error: string }>;
type Msg = { id: number; from: 'you' | 'ai'; text: string; card?: Card; job?: boolean };
const ASKS: Record<Lang, string[]> = { en: ['Book a call', 'How much does it cost?', 'Show me a clinic website', 'Check my website', 'Tell me a joke'], hi: ['Call book karo', 'Kitna paisa lagega?', 'Clinic ki website dikhao', 'Meri website check karo', 'Ek chutkula sunao'] };

/** The caller did not hear the last answer */
const AGAIN = /^(please )?(repeat|repeat that|say that again|say it again|once more|again|what did you say|pardon|phir se bolo|phir se boliye|dobara bolo|kya bola|kya kaha|फिर से बोलो|फिर से बोलिए|दोबारा बोलो|दोबारा बोलिए|क्या बोला|क्या कहा|वापस बोलो)[.?!। ]*$/i;
export function CallPanel({ hello, turn, asks, privacy = true, openMic = false }: { /** the server can turn sound into text */ openMic?: boolean; hello: Line; turn: CallTurn; asks?: Record<Lang, string[]>; privacy?: boolean }) {
  const [live, setLive] = useState(false), [lang, setLang] = useState<Lang>('en'), [log, setLog] = useState<Msg[]>([]), [draft, setDraft] = useState<Draft>({}), [busy, setBusy] = useState(false), [mic, setMic] = useState(true), [sound, setSound] = useState(true), [text, setText] = useState(''), [secs, setSecs] = useState(0), [hears, setHears] = useState(true), [ringing, setRinging] = useState(false), [asking, setAsking] = useState(false), call = useRef(0), ring = useRef<ReturnType<typeof setTimeout>>(undefined);
  const now = useRef({ live, lang, log, draft, mic, sound, busy }), id = useRef(0), end = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), voice = useVoice(), box = useRef<HTMLDivElement>(null), last = useRef<{ speak: string; lang: Lang; sign?: string }>(undefined);
  useEffect(() => { now.current = { live, lang, log, draft, mic, sound, busy }; });
  useEffect(() => { const t = setTimeout(() => { allowOpenMic(openMic, audio); setHears(canHear()); setMic(canHear()); }, 0); return () => clearTimeout(t); }, [openMic]);
  useEffect(() => { if (!live) return; return () => outsideEar()?.close?.(); }, [live]);
  useEffect(() => { if (!live) return; const t = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(t); }, [live]);
  useEffect(() => { const b = end.current?.parentElement; b?.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }); }, [log, busy, voice.partial]);
  useEffect(() => { if (live && (draft.want === 'email' || draft.want === 'url')) field.current?.focus({ preventScroll: true }); }, [draft.want, live]);

  const add = useCallback((m: Omit<Msg, 'id'>) => setLog(l => [...l, { ...m, id: ++id.current }]), []);
  const { hear, unlock, finish, speak, listen, hush, deaf } = voice;
  const reply = useCallback((r: { say: string; speak: string; lang: Lang; voice?: Lang; card?: Card; sign?: string }, job: boolean, stop = false) => {
    last.current = { speak: r.speak, lang: r.voice ?? r.lang, sign: r.sign }; add({ from: 'ai', text: r.say, card: r.card, job }); speak(r.speak, r.voice ?? r.lang, !now.current.sound, r.sign, () => { if (stop) setLive(false); else if (now.current.live && now.current.mic && !tapEachTurn()) listen(r.lang); });
  }, [add, speak, listen]);

  /** The caller said yes. The same server code as the contact forms checks and saves it. */
  const send = useCallback(async (d: Draft, l: Lang) => {
    const f = new FormData(); f.set('name', d.name ?? ''); f.set('email', d.email ?? ''); let r: FormState;
    if (d.task === 'book') { f.set('startsAt', d.startsAt ?? ''); f.set('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone); f.set('topic', 'Booked on a call with Shruti, the virtual assistant'); r = await bookCall({}, f); } else { f.set('message', d.message ?? ''); r = await sendMessage({}, f); }
    const me = { name: d.name, email: d.email };
    if (r.ok) { setDraft(me); return reply(tell(d.task === 'book' ? PANEL.booked(r.when ?? '', r.note) : PANEL.sent, l), false); }
    const e = r.errors, want = e?.startsAt ? 'time' as const : e?.email ? 'email' as const : e?.name ? 'name' as const : e?.message ? 'message' as const : undefined, why = Object.values(e ?? {}).flat().filter(Boolean)[0] ?? r.error ?? 'This was not saved. Please try again.';
    setDraft(want ? { ...d, want, ...(want === 'time' && { startsAt: undefined, day: undefined }), ...(want === 'email' && { email: undefined }) } : { ...d, want: 'confirm' }); reply(tell(PANEL.failed(why), l), true);
  }, [reply]);
  const inspect = useCallback(async (url: string, l: Lang) => {
    const f = new FormData(); f.set('url', url); const r = await runCheck({}, f);
    if (!r.checks) { const why = r.error ?? 'The check did not finish.'; setDraft(d => ({ name: d.name, email: d.email, task: 'check', want: 'url' })); return reply(tell(PANEL.failed(why), l), true); }
    const good = r.checks.filter(c => c.ok).length, bad = r.checks.filter(c => !c.ok), all = r.checks.length; setDraft(d => ({ name: d.name, email: d.email, offer: 'book' }));
    reply({ ...tell(PANEL.checked(good, all, bad[0]), l), card: bad.length ? { kind: 'list', title: 'What to fix', rows: bad.slice(0, 5).map(c => [c.title, c.text]), href: `/check?url=${encodeURIComponent(r.url ?? url)}` } : undefined }, false);
  }, [reply]);

  const take = useCallback(async (said: string) => {
    const s = now.current; if (!said.trim() || s.busy || !s.live) return; call.current++; setAsking(false); clearTimeout(ring.current); setRinging(false); hush(); deaf();
    const old = last.current; if (old && AGAIN.test(said.trim())) { add({ from: 'you', text: said }); setText(''); speak(old.speak, old.lang, !s.sound, old.sign, () => { if (now.current.live && now.current.mic && !tapEachTurn()) listen(s.lang); }); return; }
    const inJob = Boolean(s.draft.task); add({ from: 'you', text: said, job: inJob }); setText(''); setBusy(true); now.current.busy = true;
    try {
      /* Names, email addresses and messages given during a job are left out of what the AI model may read */
      const r = await turn({ text: said, lang: s.lang, draft: s.draft, zone: Intl.DateTimeFormat().resolvedOptions().timeZone }, s.log.filter(m => !m.job).slice(-8).map(({ from, text: t }) => ({ from, text: t })));
      if (!now.current.live) return; if ('error' in r) return reply(tell(PANEL.failed(r.error), s.lang), true);
      setLang(r.lang); setDraft(r.draft); if (r.run === 'send') await send(r.draft, r.lang); else if (r.run === 'check') { reply(r, true); await inspect(r.draft.url!, r.lang); } else reply(r, Boolean(r.draft.task), r.end);
    } catch { reply(tell(PANEL.lost, s.lang), true); } finally { setBusy(false); now.current.busy = false; }
  }, [add, deaf, hush, inspect, listen, reply, send, speak, turn]);
  useEffect(() => { hear(take); }, [hear, take]);

  const begin = (l: Lang) => { setLang(l); setLog([]); setDraft({}); setSecs(0); setLive(true); if (innerWidth < 900) setTimeout(() => { if (box.current) scrollTo({ top: box.current.getBoundingClientRect().top + scrollY - 88, behavior: 'instant' }); }, 80); now.current = { ...now.current, live: true, lang: l, draft: {}, log: [], busy: false }; setBusy(false); prime(); clearTimeout(ring.current); const me = ++call.current;
    const dial = () => { if (me !== call.current || !now.current.live) return; setAsking(false); setRinging(true); ringTone(now.current.sound); ring.current = setTimeout(() => { setRinging(false); if (now.current.live) reply(tell(hello, l), false); }, 2300); };
    if (now.current.mic) { setAsking(true); unlock(l).then(dial); } else dial(); };
  useEffect(() => () => clearTimeout(ring.current), []);
  const stop = () => { call.current++; setAsking(false); clearTimeout(ring.current); setRinging(false); now.current.live = false; hush(); deaf(); setLive(false); setBusy(false); };
  const poke = () => { if (!live || busy || ringing || asking) return; if (voice.hearing) return finish(); if (voice.talking) hush(); if (!mic) { setMic(true); now.current.mic = true; } listen(lang); };
  const mood = !live ? 'idle' : busy ? 'thinking' : voice.talking ? 'speaking' : voice.hearing ? 'listening' : 'idle', zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const status = !live ? secs ? 'Call ended' : 'Ready' : asking ? 'Allow the microphone' : ringing ? 'Ringing' : busy ? 'Thinking' : voice.talking ? 'Speaking. Tap to interrupt' : voice.hearing ? 'Listening' : voice.trouble === 'blocked' ? voice.why === 'busy' ? 'Tap to speak' : 'No microphone' : !mic ? 'Microphone off. Please type' : voice.trouble === 'quiet' ? 'I did not hear anything' : 'Your turn';
  const nice = (iso: string) => new Date(iso).toLocaleString('en-GB', { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }), round = 'grid size-14 place-items-center rounded-2xl transition-colors';
  const card = (c: Card, fresh: boolean) => c.kind === 'projects' ? <div className="mt-3 grid grid-cols-2 gap-2.5">{c.items.map(p => <Link key={p.slug} href={`/work/${p.slug}`} target="_blank" className="group overflow-hidden rounded-xl border border-line bg-night">{p.image && <img src={p.image} alt="" width={1920} height={1200} className="aspect-16/10 w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />}<span className="block px-3 py-2.5 leading-tight font-[600]">{p.title}<span className="block text-[.9rem] font-[400] text-soft">{p.kind}</span></span></Link>)}</div>
    : c.kind === 'link' ? <Link href={c.href} target="_blank" className="mt-3 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line px-4 py-2 hover:bg-ink/8">{c.title}<ArrowUpRight className="size-5 shrink-0 text-soft" aria-hidden="true" /></Link>
    : c.kind === 'slots' ? <div className="mt-3 flex flex-wrap gap-2">{c.slots.map(s => <button key={s} type="button" disabled={!fresh || busy} onClick={() => { const d = { ...now.current.draft, startsAt: s }; setDraft(d); now.current.draft = d; take(nice(s)); }} className="min-h-11 rounded-xl border border-ink/30 px-3.5 hover:bg-ink hover:text-night disabled:opacity-45">{nice(s)}</button>)}</div>
    : <div className="mt-3 rounded-xl border border-line p-4"><p className="font-[620]">{c.title}</p><dl className="mt-2 grid gap-2.5">{c.rows.map(([a, b], i) => <div key={i}><dt>{a}</dt><dd className="text-[.95rem] text-soft">{b}</dd></div>)}</dl><Link href={c.href} target="_blank" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sky underline-offset-4 hover:underline">Open all<ArrowUpRight className="size-4.5" aria-hidden="true" /></Link></div>;

  return (
    <div ref={box} className={cn('call glass', (live || log.length > 0) && 'call-on')}><div className="call-orb"><button type="button" onClick={live ? poke : () => begin(lang)} className="block size-full" aria-label={live ? 'Speak or finish speaking' : 'Start the call'}><VoiceOrb mood={mood} /></button>
      <p className="call-status" role="status"><span className={cn('size-2.5 rounded-full', live ? 'bg-good' : 'bg-ink/40')} />{status}{live && <span className="text-soft tabular-nums">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</span>}</p></div>
      <div className="flex min-w-0 flex-col">
        {!live && !log.length ? <div className="my-auto p-6 sm:p-10"><p className="h-md">Hello, I am Shruti</p><p className="mt-3 max-w-[40ch] text-soft">I am the virtual assistant here. Call me and talk about your project, or about anything else.</p><div className="mt-7 grid gap-3 sm:grid-cols-2"><Button type="button" onClick={() => begin('en')}><Phone aria-hidden="true" />Call in English</Button><Button type="button" variant="light" onClick={() => begin('hi')}><Phone aria-hidden="true" />Hindi mein call</Button></div>{!hears && <p className="mt-5 text-soft">This browser cannot listen, so you type and she speaks. Chrome, Edge and Safari can listen.</p>}{privacy && <p className="mt-6 text-[.93rem] text-soft">{openMic ? 'Your browser, or our server with Google Gemini, turns your voice into text. We do not keep the sound. ' : 'Your browser turns your voice into text, and may use its maker’s servers for that. We do not record the call. '}<Link href="/privacy" className="underline underline-offset-4">Privacy</Link></p>}</div>
        : <><div className="call-log" data-lenis-prevent aria-live="polite">{live && voice.trouble === 'blocked' && mic && <div role="alert" className="rounded-2xl border border-[#ffb457]/60 p-4"><p className="font-[620]">{voice.why === 'busy' ? 'Please tap before you speak' : 'I cannot hear you'}</p><p className="mt-1 text-soft">{micHelp(voice.why)}</p>{voice.why && voice.why !== 'busy' && <p className="mt-2 text-[.9rem] text-soft">Reason: {voice.why}</p>}</div>}{asking && <p className="m-auto flex items-center gap-3 text-[1.2rem]"><Mic className="size-6 animate-pulse text-good" aria-hidden="true" />Please allow the microphone</p>}{ringing && <p className="m-auto flex items-center gap-3 text-[1.2rem]"><Phone className="size-6 animate-bounce text-good" aria-hidden="true" />Calling Shruti</p>}{log.map((m, i) => <div key={m.id} className={m.from === 'you' ? 'ml-auto max-w-[86%] rounded-2xl rounded-br-md bg-blue px-4.5 py-3 text-white' : 'max-w-[94%] rounded-2xl rounded-bl-md bg-ink/9 px-4.5 py-3'}><p className="break-words">{m.text}</p>{m.card && card(m.card, i === log.length - 1)}</div>)}
          {live && draft.want === 'confirm' && draft.task !== 'mark' && !busy && <div className="max-w-[94%] rounded-2xl border border-sky/60 p-4.5"><dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">{([['Name', draft.name], ['Email', draft.email], draft.task === 'book' ? ['Time', draft.startsAt && nice(draft.startsAt)] : ['Message', draft.message]] as [string, string | undefined][]).map(([a, b]) => <div key={a} className="contents"><dt className="text-soft">{a}</dt><dd className="break-words">{b}</dd></div>)}</dl><div className="mt-4 flex flex-wrap gap-2.5"><Button type="button" size="md" onClick={() => take('yes')}><Check aria-hidden="true" />{draft.task === 'book' ? 'Yes, book it' : 'Yes, send it'}</Button><Button type="button" size="md" variant="line" onClick={() => take('change')}>Change</Button></div></div>}
          {voice.partial && <p className="ml-auto max-w-[86%] rounded-2xl bg-blue/35 px-4.5 py-3">{voice.partial}</p>}{busy && <p className="call-dots" aria-label="Thinking"><i /><i /><i /></p>}<div ref={end} /></div>
          {live && hears && !ringing && !asking && <div className="px-4 pb-3 sm:px-6"><button type="button" disabled={busy} onClick={poke} className={cn('flex min-h-15 w-full items-center justify-center gap-3 rounded-2xl px-3 text-[1.05rem] font-[640] sm:text-[1.12rem] transition-colors disabled:opacity-45', voice.hearing ? 'bg-good text-night' : 'bg-blue text-white hover:brightness-115')}>{voice.hearing ? <Check aria-hidden="true" /> : <Mic aria-hidden="true" />}{voice.hearing ? outsideEar()?.free ? 'Listening. Just speak' : 'Listening. Tap when done' : voice.talking ? 'Interrupt and speak' : voice.trouble === 'blocked' && voice.why !== 'busy' ? 'Try the microphone again' : 'Tap and speak'}</button></div>}
          {live ? <><div className="flex gap-2 overflow-x-auto px-4 pb-3 sm:px-6" data-lenis-prevent>{!draft.task && (asks ?? ASKS)[lang].map(a => <button key={a} type="button" disabled={busy} onClick={() => take(a)} className="min-h-11 shrink-0 rounded-xl border border-ink/25 px-4 whitespace-nowrap hover:bg-ink/10">{a}</button>)}</div>
            <form className="flex items-center gap-2.5 border-t border-line p-4 sm:px-6" onSubmit={e => { e.preventDefault(); take(text); }}><input ref={field} value={text} onChange={e => setText(e.target.value)} aria-label="Type instead of speaking" placeholder={draft.want === 'email' ? 'name@company.com' : draft.want === 'url' ? 'yourshop.com' : 'Or type here'} inputMode={draft.want === 'email' ? 'email' : draft.want === 'url' ? 'url' : 'text'} autoComplete={draft.want === 'email' ? 'email' : 'off'} maxLength={1500} className="min-h-13 w-full min-w-0 rounded-xl border border-ink/30 bg-transparent px-4 outline-none placeholder:text-soft focus:border-sky" /><button type="submit" aria-label="Send" disabled={!text.trim() || busy} className="grid size-13 shrink-0 place-items-center rounded-xl bg-ink text-night disabled:opacity-40"><SendHorizontal className="size-5" aria-hidden="true" /></button></form></> : <div className="flex flex-wrap gap-3 border-t border-line p-5"><Button type="button" size="md" onClick={() => begin(lang)}><Phone aria-hidden="true" />Call again</Button></div>}</>}
        {live && <div className="flex justify-center gap-3 px-4 pb-5"><button type="button" aria-label={mic ? 'Turn the microphone off' : 'Turn the microphone on'} disabled={!hears} onClick={() => { const on = !mic; setMic(on); now.current.mic = on; if (on) { if (!voice.talking && !busy && !ringing && !asking) listen(lang); } else deaf(); }} className={cn(round, mic ? 'bg-ink/12 hover:bg-ink/25' : 'bg-ink text-night', 'disabled:opacity-40')}>{mic ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}</button><button type="button" aria-label={sound ? 'Turn her voice off' : 'Turn her voice on'} onClick={() => { now.current.sound = !sound; setSound(!sound); if (sound && voice.talking) { hush(); if (mic && !tapEachTurn()) listen(lang); } }} className={cn(round, sound ? 'bg-ink/12 hover:bg-ink/25' : 'bg-ink text-night')}>{sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}</button><button type="button" aria-label="End the call" onClick={stop} className={cn(round, 'bg-[#d92b3a] text-white hover:bg-[#ef4352]')}><PhoneOff aria-hidden="true" /></button></div>}
      </div></div>
  );
}
