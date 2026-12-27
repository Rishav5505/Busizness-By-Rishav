import { describe, expect, it } from 'vitest';
import { FAQ, SERVICES } from '@/content/site';
import { PLANS } from '@/content/planner';
import { search } from '@/lib/ask';

const all = [...FAQ.map(([title, text]) => ({ title, text, href: '/contact' })), ...SERVICES.map(s => ({ title: s.title, text: s.text, href: `/services#${s.id}`, words: s.gets.join(' ') }))];
describe('quick answers', () => {
  it.each([['price?', 'How much does a project cost?'], ['How long will it take', 'How long does it take?'], ['who owns the code', 'Who owns the code and data?'], ['chatbot for my shop', 'AI agents and assistants'], ['android', 'Mobile apps'], ['do you work in dubai', 'Do you work with clients outside India?']])('answers "%s"', (q, title) => expect(search(q, all)[0]?.title).toBe(title));
  it('says nothing when it does not know', () => { expect(search('football score', all)).toEqual([]); expect(search('the', all)).toEqual([]); expect(search('', all)).toEqual([]); });
});
it('every plan points to a real service', () => PLANS.forEach(p => expect(SERVICES.map(s => s.title)).toContain(p.need)));
