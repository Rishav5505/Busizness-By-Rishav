/** Small language tools for speech in English, Hindi and Hinglish. Pure functions, easy to test. */
const DIGITS = '०१२३४५६७८९';
export const clean = (s: string) => s.toLowerCase().normalize('NFC').replace(/[०-९]/g, d => String(DIGITS.indexOf(d))).replace(/[’']/g, '').replace(/[,!?;।"“”]+/g, ' ').replace(/\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
/** True when one of the words or phrases is in the sentence as a whole word */
export const has = (s: string, words: string) => { const t = ` ${s} `; return words.split('|').some(w => t.includes(` ${w} `)); };

const HOURS: [number, string][] = [[1, 'one|ek|एक'], [2, 'two|do|दो'], [3, 'three|teen|तीन'], [4, 'four|char|chaar|चार'], [5, 'five|paanch|panch|पांच|पाँच'], [6, 'six|chhe|che|छह|छः|छे'], [7, 'seven|saat|सात'], [8, 'eight|aath|आठ'], [9, 'nine|nau|नौ'], [10, 'ten|das|दस'], [11, 'eleven|gyarah|ग्यारह'], [12, 'twelve|barah|बारह']];
const DAYS = ['sunday|ravivar|itvaar|itwar|sunday ko|रविवार|इतवार|संडे', 'monday|somvar|somwar|सोमवार|मंडे', 'tuesday|mangalvar|mangalwar|मंगलवार|मंगल|ट्यूजडे', 'wednesday|budhvar|budhwar|बुधवार|बुध|वेडनेसडे', 'thursday|guruvar|guruwar|गुरुवार|गुरूवार|थर्सडे', 'friday|shukravar|shukrawar|शुक्रवार|फ्राइडे', 'saturday|shanivar|shaniwar|शनिवार|सैटरडे'];
const MORNING = 'morning|subah|सुबह|am|a.m', LATER = 'afternoon|evening|dopahar|shaam|sham|दोपहर|शाम|pm|p.m';

export const localDay = (t: number | string, timeZone: string) => new Date(t).toLocaleDateString('en-CA', { timeZone });
export const localTime = (t: string, timeZone: string) => { const [h, m] = new Date(t).toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).split(':').map(Number); return { h, m }; };

/** The day a caller means, as 2026-12-31, in the caller's own time zone */
export function findDay(raw: string, now: Date, timeZone: string): string | undefined {
  const s = clean(raw), at = (n: number) => localDay(now.getTime() + n * 864e5, timeZone);
  if (has(s, 'day after tomorrow|parso|parson|परसों')) return at(2);
  if (has(s, 'tomorrow|kal|कल')) return at(1);
  if (has(s, 'today|aaj|आज')) return at(0);
  const wd = DAYS.findIndex(d => has(s, d));
  if (wd >= 0) for (let i = 1; i <= 7; i++) if (new Date(`${at(i)}T12:00:00Z`).getUTCDay() === wd) return at(i);
  const date = s.match(/(?:^| )(\d{1,2})(?:st|nd|rd|th| tarikh| तारीख| january| february| march| april| may| june| july| august| september| october| november| december)(?= |$)/);
  if (date) for (let i = 0; i <= 31; i++) if (Number(at(i).slice(8)) === Number(date[1])) return at(i);
}

/** The part of the day and the clock time a caller means. "4" alone gives an hour without a half of the day. */
export function findTime(raw: string): { h?: number; m: number; half?: 'am' | 'pm' } | undefined {
  const s = clean(raw).replace(/(\d)(am|pm)\b/g, '$1 $2'), half = has(s, MORNING) ? 'am' : has(s, LATER) ? 'pm' : undefined;
  const digits = s.match(/(?:^| )(\d{1,2})(?:[:.](\d{2}))?(?= |$)/), sadhe = has(s, 'sadhe|saadhe|साढ़े|साढे|half past|thirty');
  /* "do" is two in Hindi and a verb in English, so it only counts next to a word for the clock */
  const word = HOURS.find(([n, w]) => has(s, w) && (n > 2 || has(s, 'baje|बजे|oclock|am|pm|at|clock|morning|afternoon|subah|dopahar|सुबह|दोपहर')))?.[0], h = digits ? Number(digits[1]) : word;
  if (h === undefined || h > 23) return half ? { m: 0, half } : undefined;
  return { h, m: digits?.[2] ? Number(digits[2]) : sadhe ? 30 : 0, half: h > 12 ? 'pm' : half };
}

export const matchSlots = (slots: string[], t: NonNullable<ReturnType<typeof findTime>>, timeZone: string) => slots.filter(x => { const { h, m } = localTime(x, timeZone); return (t.h === undefined || (h % 12 === t.h % 12 && m === t.m)) && (!t.half || (t.half === 'am') === (h < 12)); });

/** "My name is Asha Verma" gives "Asha Verma". Returns nothing when it does not look like a name. */
export function findName(raw: string): string | undefined {
  let s = raw.replace(/[.,!?।]+/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(yes|yeah|haan|haan ji|ji|हाँ|हां|जी|ok|okay|so|well)\s+/i, '').replace(/^(my name is|my names|the name is|name is|this is|it is|its|i am|im|i’m|i'm|mera naam|mera nam|naam|main|मेरा नाम|नाम|मैं)\s+/i, '').replace(/\s+(hai|hain|hoon|hun|है|हैं|हूँ|हूं|here|speaking)$/i, '').trim();
  return /^[\p{L}\p{M}][\p{L}\p{M}'’ -]{1,59}$/u.test(s) && s.split(' ').length <= 4 ? s.replace(/(^| )\p{Ll}/gu, c => c.toUpperCase()) : undefined;
}

/** Reads "my shop dot com" as myshop.com */
export function findUrl(raw: string): string | undefined {
  const s = raw.toLowerCase().replace(/\s*(?:\bdot\b|डॉट)\s*/g, '.').replace(/\s*\bslash\b\s*/g, '/').replace(/डॉटकॉम|कॉम/g, 'com');
  return s.match(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/)?.[0].replace(/[.,]+$/, '');
}
export const findEmail = (raw: string) => raw.toLowerCase().replace(/\s+at the rate\s+|\s+at\s+|\s+एट\s+/g, '@').replace(/\s*(?:\bdot\b|डॉट)\s*/g, '.').match(/[^\s@,]+@[^\s@,]+\.[a-z]{2,}/)?.[0];
