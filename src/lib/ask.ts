export type Entry = { title: string; text: string; href: string; words?: string };
/* Different words that people use for the same thing */
const SAME = [['cost', 'price', 'pricing', 'budget', 'charge', 'fee', 'rate', 'money', 'expensive', 'quote'], ['time', 'long', 'duration', 'deadline', 'weeks', 'days', 'fast', 'quick'], ['call', 'meeting', 'talk', 'book', 'schedule', 'contact', 'phone', 'whatsapp', 'email'], ['ai', 'chatbot', 'bot', 'assistant', 'agent', 'gpt', 'llm'], ['website', 'site', 'web', 'landing', 'page'], ['shop', 'store', 'ecommerce', 'commerce', 'cart', 'sell'], ['app', 'apps', 'mobile', 'android', 'iphone', 'ios'], ['software', 'system', 'erp', 'crm', 'dashboard', 'tool'], ['job', 'jobs', 'career', 'careers', 'hiring', 'work with you', 'intern', 'internship'], ['school', 'coaching', 'institute', 'education', 'students'], ['safe', 'security', 'privacy', 'data', 'private'], ['own', 'owner', 'owns', 'ownership', 'rights', 'code'], ['support', 'maintenance', 'care', 'update', 'hosting', 'after launch'], ['abroad', 'international', 'outside', 'country', 'usa', 'uk', 'dubai']];
const STOP = new Set('a an and are as at be by can could do does for from give have how i if in is it me my of on or our should tell that the this to us want we what when where which who will with would you your much many need please about'.split(' '));
const tokens = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
const stem = (w: string) => w.length > 4 ? w.replace(/(ies|es|s|ing|ed)$/, '') : w;
const group = new Map(SAME.flatMap((g, i) => g.map(w => [stem(w), i] as const)));

/** Finds the best entries for a question. Works in the browser, so nothing people type leaves their device. */
export function search(query: string, entries: Entry[], max = 5): Entry[] {
  const q = tokens(query).filter(w => !STOP.has(w)).map(stem); if (!q.length) return [];
  const score = (text: string, w: string) => { const t = tokens(text).map(stem); if (t.includes(w)) return 3; if (w.length > 2 && t.some(x => x.startsWith(w))) return 2; const g = group.get(w); return g !== undefined && t.some(x => group.get(x) === g) ? 1.6 : 0; };
  return entries.map(e => ({ e, s: q.reduce((sum, w) => sum + score(e.title, w) * 2.2 + score(e.words ?? '', w) * 2 + score(e.text, w) * .7, 0) / q.length })).filter(x => x.s >= 1.4).sort((a, b) => b.s - a.s).slice(0, max).map(x => x.e);
}
