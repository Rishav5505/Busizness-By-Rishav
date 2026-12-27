import 'server-only';
import type { Lang, Reply } from './types';
import { clean } from './words';

/** The subject of a question: "who was Ada Lovelace" gives "ada lovelace" */
export const subject = (raw: string) => clean(raw).replace(/^(please |can you |could you |shruti |श्रुति |mujhe |मुझे )+/, '').replace(/(what is|what are|whats|who is|who was|who are|who invented|where is|when was|when did|meaning of|tell me about|the capital of|kya hota hai|kya hai|kaun hai|kaun tha|kahan hai|kab hua|ke baare mein|ke baare me|ke bare me|batao|bataiye|क्या होता है|क्या है|कौन है|कौन था|कौन थे|कहाँ है|कहां है|कब हुआ|के बारे में|बताओ|बताइए|बताइये)/g, m => /capital|invented/.test(m) ? ` ${m.replace('the ', '').replace('who ', '')} ` : ' ').replace(/(^| )(a|an|the) /g, ' ').replace(/\s+/g, ' ').trim();
const short = (s: string) => { const flat = s.replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').trim(), out: string[] = []; for (const x of flat.match(/.+?(?:[.!?](?=\s+[\p{Lu}\d]|$)|।(?=\s|$)|$)/gu) ?? []) { if (out.length && out.join(' ').length + x.length > 300) break; out.push(x.trim()); if (out.length === 2) break; } return out.join(' ').slice(0, 500); };

/** A free answer to a question about the world, with its source */
export async function lookUp(text: string, lang: Lang): Promise<Reply | null> {
  const q = subject(text).slice(0, 120); if (q.length < 2) return null; const wiki: Lang = /[ऀ-ॿ]/.test(q) ? 'hi' : 'en';
  try {
    const u = new URL(`https://${wiki}.wikipedia.org/w/api.php`); u.search = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrsearch: q, gsrlimit: '1', prop: 'extracts|info', inprop: 'url', exintro: '1', explaintext: '1', redirects: '1' }).toString();
    const r = await fetch(u, { headers: { 'user-agent': 'BusinessWebsiteAssistant/1.0' }, signal: AbortSignal.timeout(6000) }); if (!r.ok) return null;
    const j = await r.json() as { query?: { pages?: Record<string, { title: string; extract?: string; fullurl?: string }> } }, p = Object.values(j.query?.pages ?? {})[0], say = short(p?.extract ?? ''); if (!p || say.length < 20) return null;
    return { say, speak: say, lang, voice: wiki, draft: {}, card: { kind: 'link', title: `Wikipedia: ${p.title}`, text: say, href: p.fullurl?.startsWith(`https://${wiki}.wikipedia.org/`) ? p.fullurl : `https://${wiki}.wikipedia.org/wiki/${encodeURIComponent(p.title.replaceAll(' ', '_'))}` } };
  } catch { return null; }
}
