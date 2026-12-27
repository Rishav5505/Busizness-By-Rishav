import { tell, type Line } from './brain';
import type { Card, Lang, Reply, Turn } from './types';
import { clean, has } from './words';

export type Office = { fresh: { id: number; name: string; need: string; message: string }[]; freshCount: number; calls: { name: string; topic: string; startsAt: string }[]; today: number; week: number };
const YES = 'yes|haan|han|ha|ji|ok|okay|sure|kar do|हाँ|हां|जी|ठीक है|कर दो|ओके', NO = 'no|cancel|nahi|nahin|rehne do|नहीं|रहने दो|कैंसिल', many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
export const OWNER_HELLO: Line = ['Hello. Ask me about new enquiries, your calls or visits. Say report to hear everything.', 'Namaste. Naye enquiry, aapki calls ya visits ke baare mein poochiye. Sab sunna ho to report boliye.', 'नमस्ते। नई इन्क्वायरी, आपकी कॉल्स या विज़िट के बारे में पूछिए। सब सुनना हो तो रिपोर्ट बोलिए।'];

/** The assistant inside the admin panel. It reads your own data and never sends it to an outside AI. */
export function officeAnswer({ text, lang, draft: d }: Turn, o: Office): Reply & { mark?: number } {
  const s = clean(text), say = (l: Line, card?: Card, more: Partial<Reply> = {}): Reply => ({ ...tell(l, lang), draft: {}, card, ...more }), time = (iso: string, l: Lang) => new Date(iso).toLocaleString(l === 'hi' ? 'hi-IN-u-nu-latn' : 'en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true });
  if (has(s, 'bye|goodbye|hang up|alvida|call kaato|बाय|अलविदा|कॉल काटो')) return say(['Goodbye.', 'Namaste.', 'नमस्ते।'], undefined, { end: true });
  if (has(s, 'hindi|हिंदी|हिन्दी') && lang === 'en') return { ...tell(OWNER_HELLO, 'hi'), draft: {} };
  if (has(s, 'english|अंग्रेजी|इंग्लिश') && lang === 'hi') return { ...tell(OWNER_HELLO, 'en'), draft: {} };
  if (d.task === 'mark' && d.mark) { if (has(s, NO)) return say(['Left as it is.', 'Theek hai, waise hi rehne diya.', 'ठीक है, वैसे ही रहने दिया।']); if (has(s, YES)) return { ...say(['Done. It is marked as contacted.', 'Ho gaya. Contacted mark kar diya.', 'हो गया। कॉन्टैक्टेड मार्क कर दिया।']), mark: d.mark }; }
  const [first] = o.fresh, news: Line = [o.freshCount ? `You have ${many(o.freshCount, 'new enquiry', 'new enquiries')}.` : 'No new enquiries.', o.freshCount ? `Aapke paas ${o.freshCount} nayi enquiry hain.` : 'Koi nayi enquiry nahi hai.', o.freshCount ? `आपके पास ${o.freshCount} नई इन्क्वायरी हैं।` : 'कोई नई इन्क्वायरी नहीं है।'];
  const next = o.calls[0], calls: Line = next ? [`${many(o.calls.length, 'call is', 'calls are')} coming up. The next one is with ${next.name}, ${time(next.startsAt, 'en')}.`, `${o.calls.length} call aane wali hain. Agli call ${next.name} ke saath hai, ${time(next.startsAt, 'en')}.`, `${o.calls.length} कॉल आने वाली हैं। अगली कॉल ${next.name} के साथ है, ${time(next.startsAt, 'hi')}।`] : ['No calls are booked.', 'Koi call book nahi hai.', 'कोई कॉल बुक नहीं है।'];
  const seen: Line = [`${many(o.today, 'page view', 'page views')} today and ${o.week} in the last seven days.`, `Aaj ${o.today} page view hue, aur saat din mein ${o.week}.`, `आज ${o.today} पेज व्यू हुए, और सात दिन में ${o.week}।`], join = (...l: Line[]): Line => [l.map(x => x[0]).join(' '), l.map(x => x[1]).join(' '), l.map(x => x[2]).join(' ')];
  const listNews: Card | undefined = first && { kind: 'list', title: 'New enquiries', href: '/admin', rows: o.fresh.map(e => [e.name, e.need || e.message.slice(0, 90)]) }, listCalls: Card | undefined = next && { kind: 'list', title: 'Coming calls', href: '/admin/meetings', rows: o.calls.map(c => [c.name, time(c.startsAt, 'en')]) };
  if (has(s, 'mark|done|contacted|answered|ho gaya|mark karo|मार्क|हो गया')) return first ? { ...say([`Shall I mark the enquiry from ${first.name} as contacted?`, `Kya main ${first.name} ki enquiry ko contacted mark kar doon?`, `क्या मैं ${first.name} की इन्क्वायरी को कॉन्टैक्टेड मार्क कर दूँ?`]), draft: { task: 'mark', mark: first.id, want: 'confirm' } } : say(news);
  if (has(s, 'read|padho|padh do|sunao|latest|kya likha|पढ़ो|पढ़ दो|सुनाओ|क्या लिखा')) return first ? say([`${first.name} wrote: ${first.message}`, `${first.name} ne likha: ${first.message}`, `${first.name} ने लिखा: ${first.message}`], listNews) : say(news);
  if (has(s, 'report|everything|all|summary|sab|sab batao|aaj ka|kya hai aaj|रिपोर्ट|सब|सब बताओ|आज क्या है')) return say(join(news, calls, seen), listNews ?? listCalls);
  if (has(s, 'enquiry|enquiries|inquiry|lead|leads|message|messages|customer|client|clients|kisne|इन्क्वायरी|इंक्वायरी|लीड|मैसेज|कस्टमर|ग्राहक|किसने')) return say(first ? join(news, [`The latest is from ${first.name}. Say read to hear it.`, `Sabse nayi ${first.name} ki hai. Sunne ke liye padho boliye.`, `सबसे नई ${first.name} की है। सुनने के लिए पढ़ो बोलिए।`]) : news, listNews);
  if (has(s, 'call|calls|meeting|meetings|appointment|schedule|कॉल|कॉल्स|मीटिंग')) return say(calls, listCalls);
  if (has(s, 'visit|visits|visitors|traffic|views|kitne log|विज़िट|विजिट|कितने लोग|ट्रैफिक')) return say(seen, { kind: 'list', title: 'Visits', href: '/admin/visits', rows: [['Today', String(o.today)], ['Seven days', String(o.week)]] });
  return say(OWNER_HELLO);
}
