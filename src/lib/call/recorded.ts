import files from '@/content/voice.json';

/** A short name for a spoken line. The recording script and the browser both use it. */
export function voiceId(lang: string, text: string) { let a = 2166136261, b = 5381; for (const c of `${lang}:${text.trim()}`) { const n = c.codePointAt(0)!; a = Math.imul(a ^ n, 16777619) >>> 0; b = (Math.imul(b, 33) ^ n) >>> 0; } return a.toString(36) + b.toString(36); }
const all = new Set<string>(files);
export const recording = (lang: string, text: string) => { const id = voiceId(lang, text); return all.has(id) ? `/voice/${id}.mp3` : null; };
