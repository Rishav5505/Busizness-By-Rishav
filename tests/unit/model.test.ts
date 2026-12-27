import { afterEach, describe, expect, it, vi } from 'vitest';
import { chat, sum } from '@/lib/call/chat';
import { isSigned, signVoice, talk, think } from '@/lib/call/model';
import { lookUp, subject } from '@/lib/call/wiki';

const w = { now: new Date(), days: [], entries: [{ title: 'Price', text: 'After the first call.', href: '/' }], projects: [], brand: 'Test Labs' };
const answers = (body: unknown, ok = true) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok, status: ok ? 200 : 429, json: async () => ({ candidates: [{ content: { parts: [{ text: typeof body === 'string' ? body : JSON.stringify(body) }] } }] }) })));
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
describe('the AI model', () => {
  it('is not called without a key', async () => { vi.stubEnv('GEMINI_API_KEY', ''); answers({}); expect(await think('hi', 'en', [], w)).toBeNull(); expect(fetch).not.toHaveBeenCalled(); });
  it('reads a good answer and ignores unknown jobs', async () => { vi.stubEnv('GEMINI_API_KEY', 'test'); answers({ say: 'Hello', speak: '', task: 'delete_everything', projects: ['a', 3] }); expect(await think('hi', 'en', [], w)).toEqual({ say: 'Hello', speak: 'Hello', task: undefined, url: undefined, projects: ['a'] }); });
  it('does not answer in English on a Hindi call', async () => { vi.stubEnv('GEMINI_API_KEY', 'test'); answers({ say: 'We can help', speak: 'We can help', task: 'none' }); expect(await think('dukaan hai', 'hi', [], w)).toBeNull(); expect(fetch).toHaveBeenCalledTimes(2); answers({ say: 'Zaroor', speak: 'ज़रूर', task: 'none' }); expect((await think('dukaan hai', 'hi', [], w))?.say).toBe('Zaroor'); });
  it('falls back when the model fails or talks nonsense', async () => { vi.stubEnv('GEMINI_API_KEY', 'test'); const log = vi.spyOn(console, 'error').mockImplementation(() => {}); answers({}, false); expect(await think('hi', 'en', [], w)).toBeNull(); answers('not json'); expect(await think('hi', 'en', [], w)).toBeNull(); log.mockRestore(); });
});

describe('questions about the world', () => {
  it('finds the subject', () => { expect(subject('Who was Ada Lovelace?')).toBe('ada lovelace'); expect(subject('ताजमहल के बारे में बताओ')).toBe('ताजमहल'); expect(subject('What is the capital of France')).toBe('capital of france'); });
  it('answers with a source, in the right language', async () => { vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ query: { pages: { 1: { title: 'Ada Lovelace', extract: 'Ada Lovelace (10 December 1815) was an English mathematician. She worked with Charles Babbage. She died in 1852.', fullurl: 'https://en.wikipedia.org/wiki/Ada_Lovelace' } } } }) }))); const r = await lookUp('who was ada lovelace', 'hi'); expect(r).toMatchObject({ say: 'Ada Lovelace was an English mathematician. She worked with Charles Babbage.', lang: 'hi', voice: 'en', card: { href: 'https://en.wikipedia.org/wiki/Ada_Lovelace' } }); });
  it('stays quiet when nothing is found', async () => { vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({}) }))); expect(await lookUp('who is zzzz', 'en')).toBeNull(); });
});
it('does sums and small talk without a model', () => { const now = new Date('2026-12-28T04:00:00Z'), z = 'Asia/Kolkata'; expect(sum('12 times 8')).toBe('96'); expect(sum('what is 20 percent of 500')).toBe('100'); expect(sum('5 / 0')).toBeUndefined(); expect(chat('what time is it', now, z)?.[0]).toContain('9:30'); expect(chat('kaisi ho', now, z)?.[1]).toContain('badhiya'); expect(chat('i need a shop', now, z)).toBeUndefined(); });
it('signs what the voice may read, and makes a playable file', async () => { vi.stubEnv('GEMINI_API_KEY', 'k'); const s = signVoice('hello')!; expect(isSigned('hello', s)).toBe(true); expect(isSigned('other', s)).toBe(false); vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ steps: [{ content: [{ type: 'audio', data: Buffer.alloc(8).toString('base64') }] }] }) }))); const b = (await talk('hello'))!; expect(b.subarray(0, 4).toString()).toBe('RIFF'); expect(b.length).toBe(52); vi.stubEnv('GEMINI_API_KEY', ''); expect(isSigned('hello', s)).toBe(false); });
