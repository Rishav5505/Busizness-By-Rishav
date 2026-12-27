import { FIXED } from '@/content/answers';
import { answer, ask, HELLO, PANEL, tell } from './brain';
import { OWNER_HELLO } from './owner';
import { JOIN, type Draft, type Lang, type World } from './types';

/** Walks through every kind of call and collects the lines she can say without a name, date or number in them */
export function fixedLines(projects: World['projects']): { lang: Lang; text: string }[] {
  const now = new Date('2027-01-04T04:00:00Z'), slot = '2027-01-05T05:30:00.000Z', zone = 'Asia/Kolkata', out = new Map<string, { lang: Lang; text: string }>();
  const full: World = { now, days: [{ date: '2027-01-05', slots: [slot] }], projects, entries: FIXED, brand: 'X' }, none = { ...full, days: [] };
  const add = (r: { speak: string; lang: Lang }) => r.speak.split(JOIN).map(x => x.trim()).filter(Boolean).forEach(text => out.set(`${r.lang}:${text}`, { lang: r.lang, text }));
  const p = { name: 'A', email: 'a@b.co' }, book: Draft = { task: 'book' }, msg: Draft = { task: 'message' };
  const talk: Record<Lang, string[]> = { en: ['hello', 'bye', 'speak hindi', 'are you human', 'how much does it cost', 'how long does it take', 'who owns the code', 'show me your work', 'show me a clinic website', 'book a call', 'leave a message', 'I need a shop website', 'check my website', 'thank you', 'zxqv', 'do you hear me', 'good morning', 'i dont understand', 'tell me more', 'weather', 'what are you doing', 'did you eat', 'stupid', 'ok', 'what do you do', 'job', 'phone number', 'where are you', 'hosting', 'payment', 'on google', 'rishav', 'i need a zxqv', 'how are you', 'great', 'you are pretty', 'who made you', 'i love you', 'i am sad', ...FIXED.map(f => f.title)], hi: ['namaste', 'bye', 'speak english', 'insaan ho', 'kitna paisa', 'kitna time', 'code kiska', 'kaam dikhao', 'clinic ki website dikhao', 'call book karo', 'message chhodna', 'clinic ki website chahiye', 'website check karo', 'shukriya', 'zxqv', 'sun rahi ho', 'good morning', 'hindi', 'samajh nahi aaya', 'aur batao', 'mausam', 'kya kar rahi ho', 'khana khaya', 'pagal', 'ok', 'kya karte ho', 'naukri', 'phone number', 'kahan ho', 'hosting', 'payment', 'google par', 'rishav', 'zxqv chahiye', 'kaisi ho', 'badhiya', 'sundar', 'kisne banaya', 'pyaar', 'udaas', 'technologies'] };
  for (const lang of ['en', 'hi'] as const) {
    const go = (text: string, draft: Draft = {}, w = full) => add(answer({ text, lang, draft, zone }, w));
    talk[lang].forEach(t => go(t)); for (let s = 0; s < 3; s++) go('joke', {}, { ...full, now: new Date(now.getTime() + s * 1000) });
    go('yes', { offer: 'book' }); go('no', { offer: 'book' }); go('cancel', { ...book, want: 'time' }); go('call book karo book a call', {}, none);
    for (const t of ['zxqv', 'sunday', '9 am', 'tomorrow']) go(t, { ...book, want: 'time' }); go('9 am', { ...book, want: 'time', day: '2027-01-05' });
    for (const want of ['name', 'email', 'url', 'message'] as const) go(want === 'name' ? 'a 1 2 3' : 'hm', { ...(want === 'url' ? { task: 'check' as const } : want === 'message' ? msg : book), ...(want !== 'message' && want !== 'url' && { startsAt: slot }), ...(want === 'email' && { name: 'A' }), want });
    for (const d of [{ ...book, ...p, startsAt: slot }, { ...msg, ...p, message: 'long enough text' }] as Draft[]) { add(ask(d, lang, full, zone)); for (const t of ['yes', 'no', 'zxqv']) go(t, { ...d, want: 'confirm' }); }
    add(ask({ task: 'check', url: 'a.co' }, lang, full, zone)); go('zxqv', { ...msg, ...p, want: 'confirm', message: 'long enough text' });
    for (const l of [HELLO('X'), OWNER_HELLO, PANEL.lost, PANEL.booked('X'), PANEL.sent, PANEL.failed('X'), PANEL.checked(1, 2)]) add(tell(l, lang));
  }
  return [...out.values()];
}
