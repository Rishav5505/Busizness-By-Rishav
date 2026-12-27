import { createListener, toWav, type Listener } from '@/lib/call/sound';
import type { Lang } from '@/lib/call/types';
import type { OutsideEar } from './outside';

/** One microphone for the whole call. iPhones let a page start the browser's own listening only after a tap, so there the page listens by itself: a pause ends the sentence, and the server turns it into text. */
export function createOpenEar(getAudio: () => AudioContext | null, onBroken: () => void): OutsideEar {
  let stream: MediaStream | null = null, nodes: AudioNode[] = [], hear: Listener | null = null, rate = 48_000, on: Parameters<OutsideEar['start']>[1] | null = null, lang: Lang = 'en', turn = 0, skip = 0, bad = 0, opening: Promise<string> | null = null, call = 0;
  const live = () => Boolean(stream?.getAudioTracks().some(t => t.readyState === 'live'));
  const close = () => { call++; turn++; on = null; hear = null; opening = null; nodes.forEach(n => n.disconnect()); nodes = []; stream?.getTracks().forEach(t => t.stop()); stream = null; };
  const send = async (x: Float32Array) => {
    const me = ++turn, to = on; on = null; if (!to) return; to.partial('…');
    try {
      const r = await fetch(`/api/hear?lang=${lang}`, { method: 'POST', headers: { 'content-type': 'audio/wav' }, body: toWav(x, rate), signal: AbortSignal.timeout(15_000) }); if (me !== turn) return;
      if (!r.ok) throw new Error(String(r.status)); const { text } = await r.json() as { text: string }; if (me !== turn) return; bad = 0;
      if (text.trim()) return to.done(text); to.partial(''); on = to; // only noise, so keep listening
    } catch { if (me !== turn) return; to.partial(''); if (++bad < 2) { on = to; return; } bad = 0; close(); onBroken(); to.fail('busy'); }
  };
  const open = async () => {
    const me = call, audio = getAudio(); if (!audio || !navigator.mediaDevices?.getUserMedia) return 'not-allowed';
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); if (me !== call) { s.getTracks().forEach(t => t.stop()); return ''; }
      stream = s; await audio.resume().catch(() => {}); await audio.audioWorklet.addModule('/ear-worklet.js'); if (me !== call) return '';
      const from = audio.createMediaStreamSource(s), ear = new AudioWorkletNode(audio, 'ear'), mute = audio.createGain(); mute.gain.value = 0; from.connect(ear).connect(mute).connect(audio.destination); nodes = [from, ear, mute]; rate = audio.sampleRate;
      ear.port.onmessage = (e: MessageEvent<Float32Array>) => { if (!on || !hear) return; if (skip > 0) { skip -= e.data.length / rate; return; } const was = hear.speaking, x = hear.feed(e.data); if (x) send(x); else if (hear.speaking !== was) on.partial(hear.speaking ? '…' : ''); };
      return '';
    } catch (e) { const name = e instanceof DOMException ? e.name : ''; close(); return name === 'NotFoundError' || name === 'NotReadableError' ? 'audio-capture' : name === 'NotAllowedError' ? 'not-allowed' : 'network'; }
  };
  return {
    free: true,
    unlock() { if (live() && nodes.length) return Promise.resolve(''); return opening ??= open().finally(() => { opening = null; }); },
    start(l, to) { lang = l; const me = ++turn; this.unlock(l).then(why => { if (me !== turn) return; if (why) return to.fail(why); getAudio()?.resume().catch(() => {}); hear = createListener(rate); skip = .2; on = to; }); },
    finish() { const x = hear?.end(); if (x) send(x); },
    stop() { turn++; on = null; },
    close,
  };
}
