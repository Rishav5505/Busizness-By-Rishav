'use server';
import { z } from 'zod';
import { FIXED } from '@/content/answers';
import { allow } from '@/lib/auth';
import { answer, ask, asksWorld } from '@/lib/call/brain';
import { lookUp } from '@/lib/call/wiki';
import { modelIsOn, signVoice, think } from '@/lib/call/model';
import type { Reply, Turn, World } from '@/lib/call/types';
import { clean } from '@/lib/call/words';
import { getOpenDays, getProjects, getSettings } from '@/lib/data';

const zone = z.string().max(60).refine(t => { try { new Intl.DateTimeFormat('en', { timeZone: t }); return true; } catch { return false; } }).catch('Asia/Kolkata');
const turn = z.object({ text: z.string().trim().min(1).max(1500), lang: z.enum(['en', 'hi']), zone, draft: z.object({ offer: z.enum(['book', 'message', 'check']).optional(), task: z.enum(['book', 'message', 'check']).optional(), want: z.enum(['time', 'name', 'email', 'message', 'url', 'confirm']).optional(), name: z.string().max(80).optional(), email: z.string().max(200).optional(), startsAt: z.iso.datetime().optional(), day: z.iso.date().optional(), message: z.string().max(1500).optional(), url: z.string().max(300).optional() }) });
const past = z.array(z.object({ from: z.enum(['you', 'ai']), text: z.string().max(1500) })).max(12).catch([]);

async function reply(input: Turn, history: unknown): Promise<Reply | { error: string }> {
  const got = turn.safeParse(input); if (!got.success) return { error: 'That did not work. Please say it again.' };
  try {
    if (!(await allow('call', 150, 60))) return { error: 'This was a long call. Please write to us instead, and a person will answer.' };
    const t = got.data; if (/[\u0900-\u097f]{2}/.test(t.text)) t.lang = 'hi'; // she follows a caller who changes to Hindi
    const [days, work, s] = await Promise.all([getOpenDays(), getProjects(), getSettings()]);
    const w: World = { now: new Date(), days, entries: FIXED, brand: s.brand, projects: work.map(({ slug, title, kind, summary, features, image }) => ({ slug, title, kind, summary, features, image })) };
    const plain = answer(t, w); if (t.draft.task || plain.end || plain.lang !== t.lang) return plain;
    const world = async () => plain.unsure && asksWorld(clean(t.text)) ? (await lookUp(t.text, t.lang)) ?? plain : plain;
    /* Short, clear requests get the recorded answer at once. Everything else goes to the model. */
    if (!modelIsOn() || (!plain.unsure && t.text.split(/\s+/).length < 6)) return world();
    const idea = await think(t.text, t.lang, past.parse(history), w); if (!idea) return world();
    const keep = { name: t.draft.name, email: t.draft.email };
    /* The rules understood a day, a time or an address, so their answer is already further along */
    if (idea.task && plain.draft.task === idea.task) return plain;
    /* A booking or a message starts only when the caller asks for one. Otherwise she answers first and a plain yes starts it. */
    if (idea.task === 'message' || idea.task === 'book') return { say: idea.say, speak: idea.speak, lang: t.lang, draft: { ...keep, offer: idea.task } };
    if (idea.task) return ask({ ...keep, task: idea.task, url: idea.task === 'check' ? idea.url : undefined }, t.lang, w, t.zone, [idea.say, idea.say, idea.speak]);
    const items = w.projects.filter(p => idea.projects.includes(p.slug)).slice(0, 3);
    return { say: idea.say, speak: idea.speak, lang: t.lang, draft: keep, ...(items.length && { card: { kind: 'projects' as const, items } }) };
  } catch (e) { console.error('call turn failed', e); return { error: 'Something went wrong on our side. Please try again.' }; }
}
/** One turn of the call. Nothing the caller says is stored here. */
export async function callTurn(input: Turn, history: unknown): Promise<Reply | { error: string }> { const r = await reply(input, history); return 'error' in r ? r : { ...r, sign: signVoice(r.speak) }; }
