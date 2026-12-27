import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { recording } from '@/lib/call/recorded';
import { fixedLines } from '@/lib/call/script';
import { FIXED } from '@/content/answers';
import { seedProjects } from '@/db/seed';
import { answer } from '@/lib/call/brain';
import { officeAnswer } from '@/lib/call/owner';
import type { Draft, Lang, World } from '@/lib/call/types';
import { findDay, findEmail, findName, findTime, findUrl } from '@/lib/call/words';
import { freeSlots, isOpenSlot } from '@/lib/slots';
import { chooseVoice, heardText, pieces } from '@/components/call/useVoice';

const now = new Date('2026-12-28T04:00:00Z'), zone = 'Asia/Kolkata'; // a Monday, 9:30 in India
const world: World = { now, days: freeSlots(now, []), entries: FIXED, brand: 'Test Labs', projects: seedProjects };
const talk = (lines: string[], lang: Lang = 'en', w = world) => { let draft: Draft = {}, r = answer({ text: lines[0], lang, draft, zone }, w); for (const text of lines.slice(1)) { draft = r.draft; lang = r.lang; r = answer({ text, lang, draft, zone }, w); } return r; };

describe('understanding speech', () => {
  it.each([['tomorrow', '2026-12-29'], ['kal subah', '2026-12-29'], ['परसों', '2026-12-30'], ['on Friday please', '2027-01-01'], ['शुक्रवार को', '2027-01-01'], ['the 30th', '2026-12-30'], ['hello', undefined]])('day "%s"', (t, d) => expect(findDay(t, now, zone)).toBe(d));
  it.each([['at 11', { h: 11, m: 0 }], ['3:30 pm', { h: 3, m: 30, half: 'pm' }], ['शाम 4 बजे', { h: 4, m: 0, half: 'pm' }], ['gyarah baje', { h: 11, m: 0 }], ['sadhe teen baje', { h: 3, m: 30 }], ['in the morning', { m: 0, half: 'am' }], ['do it', undefined]])('time "%s"', (t, x) => { const r = findTime(t); if (x) expect(r).toMatchObject(x); else expect(r).toBeUndefined(); });
  it('names, websites and emails', () => { expect(findName('My name is asha verma')).toBe('Asha Verma'); expect(findName('मेरा नाम आशा है')).toBe('आशा'); expect(findName('I need a website for my shop with 3D')).toBeUndefined(); expect(findUrl('my site is my-shop dot com')).toBe('my-shop.com'); expect(findUrl('nothing here')).toBeUndefined(); expect(findEmail('asha at the rate example dot com')).toBe('asha@example.com'); });
});
describe('a call', () => {
  it('books a call step by step and asks before it books', () => { const r = talk(['I want to book a call', 'tomorrow at 11', 'my name is Asha Verma', 'asha@example.com']); expect(r.run).toBeUndefined(); expect(r.draft).toMatchObject({ task: 'book', want: 'confirm', name: 'Asha Verma', email: 'asha@example.com', startsAt: '2026-12-29T05:30:00.000Z' }); expect(isOpenSlot(r.draft.startsAt!, now)).toBe(true); expect(answer({ text: 'yes', lang: 'en', draft: r.draft, zone }, world).run).toBe('send'); expect(answer({ text: 'no', lang: 'en', draft: r.draft, zone }, world)).toMatchObject({ draft: { task: 'book', want: 'time' } }); });
  it('does the same in Hindi, with her words in the feminine', () => { const r = talk(['कॉल बुक करो', 'कल सुबह 11 बजे', 'मेरा नाम आशा है', 'asha@example.com'], 'hi'); expect(r.draft).toMatchObject({ want: 'confirm', startsAt: '2026-12-29T05:30:00.000Z' }); expect(r.speak).toMatch(/[ऀ-ॿ]/); expect(r.say).not.toMatch(/[ऀ-ॿ]{3}.*kya/); expect(talk(['kaun ho'], 'hi').speak).toContain('सकती हूँ'); });
  it('never offers a time that is taken or a closed day', () => { const w = { ...world, days: freeSlots(now, ['2026-12-29T05:30:00.000Z']) }; expect(talk(['book a call', 'tomorrow at 11'], 'en', w).draft.startsAt).toBeUndefined(); expect(talk(['book a call', 'sunday']).draft.startsAt).toBeUndefined(); });
  it('takes a message', () => { const r = talk(['I need a website for my bakery with online orders', 'Ravi', 'ravi@example.com']); expect(r.draft).toMatchObject({ task: 'message', want: 'confirm', message: 'I need a website for my bakery with online orders' }); });
  it('checks a website', () => expect(talk(['check my website', 'example dot com'])).toMatchObject({ run: 'check', draft: { url: 'example.com' } }));
  it('shows matching work', () => { const r = talk(['show me a clinic website']); expect(r.card?.kind === 'projects' && r.card.items.some(p => p.slug === 'clinic')).toBe(true); });
  it('answers questions without inventing a price', () => { expect(talk(['how much does it cost']).say).toContain('It depends'); expect(talk(['kitna paisa lagega'], 'hi').say).toContain('nirbhar'); expect(talk(['are you a human']).say).toContain('computer'); });
  it('takes a plain yes after an offer', () => { expect(talk(['how much does it cost', 'yes please']).draft).toMatchObject({ task: 'book', want: 'time' }); expect(talk(['kitna paisa lagega', 'haan'], 'hi').draft.task).toBe('book'); expect(talk(['how much does it cost', 'no']).draft.task).toBeUndefined(); });
  it('stops, changes language and ends', () => { expect(talk(['book a call', 'cancel']).draft.task).toBeUndefined(); expect(talk(['speak hindi']).lang).toBe('hi'); expect(talk(['bye']).end).toBe(true); expect(talk(['purple monkey dishwasher']).say).toContain('do not know'); });
});
describe('the admin assistant', () => {
  const o = { fresh: [{ id: 7, name: 'Asha', need: 'Shop', message: 'Please call me' }], freshCount: 1, calls: [], today: 4, week: 20 }, go = (text: string, draft: Draft = {}) => officeAnswer({ text, lang: 'en', draft, zone }, o);
  it('reports and reads', () => { expect(go('report').say).toMatch(/1 new enquiry.*4 page views/); expect(go('read the latest').say).toContain('Please call me'); });
  it('changes a status only after a yes', () => { const r = go('mark it as contacted'); expect(r.mark).toBeUndefined(); expect(go('no', r.draft).mark).toBeUndefined(); expect(go('yes', r.draft).mark).toBe(7); });
});
it('picks a woman’s voice when there is one', () => { const v = [{ name: 'Google हिन्दी', lang: 'hi-IN' }, { name: 'Microsoft Madhur', lang: 'hi-IN' }, { name: 'Microsoft Prabhat', lang: 'en-IN' }, { name: 'Microsoft Neerja', lang: 'en-IN' }, { name: 'Samantha', lang: 'en-US' }]; expect(chooseVoice(v, 'hi')?.name).toBe('Google हिन्दी'); expect(chooseVoice(v, 'en')?.name).toBe('Microsoft Neerja'); expect(chooseVoice([{ name: 'X', lang: 'fr-FR' }], 'hi')).toBeUndefined(); expect(pieces('One. Two! तीन।')).toEqual(['One. Two! तीन।']); });
it('has a recording for every fixed line', () => { const lost = fixedLines(seedProjects).filter(l => !recording(l.lang, l.text) || !existsSync(`public${recording(l.lang, l.text)}`)); expect(lost, 'Run the steps in scripts/voice/record.py').toEqual([]); });
it('reads one sentence from repeated results, as Android phones send them', () => { const r = (...t: string[]) => t.map(transcript => [{ transcript }]); expect(heardText(r('call', 'call book', 'call book karo'), true)).toBe('call book karo'); expect(heardText(r('call', 'call book', 'call book karo'))).toBe('call book karo'); expect(heardText(r('I need a shop', 'with payment'))).toBe('I need a shop with payment'); expect(heardText([])).toBe(''); });
describe('everyday questions without a language model', () => {
  it.each(['हेलो', 'सुन रही हो', 'आप लोग क्या करते हैं', 'फोन नंबर दो', 'आप कहां से हो', 'ऑफिस कहां है', 'होस्टिंग मिलेगी क्या', 'एडवांस देना पड़ेगा', 'पेमेंट कैसे करें', 'गूगल पर कैसे आएगा मेरा वेबसाइट', 'हिंदी में बात करो', 'और बताओ', 'समझ नहीं आया', 'तुम्हारा मालिक कौन है', 'मुझे जॉब चाहिए', 'मेरा रेस्टोरेंट है', 'आज मौसम कैसा है', 'खाना खाया'])('"%s" gets a real answer', t => { const r = talk([t], 'hi'); expect(r.unsure).toBeFalsy(); expect(r.say).not.toContain('nahi pata'); });
  it.each(['can you hear me', 'what do you do', 'give me your phone number', 'where are you located', 'how do i pay', 'who is rishav', 'ok', 'tell me more'])('"%s" gets a real answer', t => expect(talk([t]).unsure).toBeFalsy());
  it('keeps a long request as a message', () => { const r = talk(['I want an online shop with payment and a WhatsApp button']); expect(r.draft).toMatchObject({ task: 'message', want: 'name' }); });
});
