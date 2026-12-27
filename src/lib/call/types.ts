import type { Entry } from '@/lib/ask';
import type { Day } from '@/lib/slots';

export type Lang = 'en' | 'hi';
/** What the caller wants done, and what we know so far. It lives in the browser until the caller confirms. */
export type Draft = { task?: 'book' | 'message' | 'check' | 'mark'; mark?: number; /** a job she just offered, so that a plain yes is enough */ offer?: 'book' | 'message' | 'check'; want?: 'time' | 'name' | 'email' | 'message' | 'url' | 'confirm'; name?: string; email?: string; startsAt?: string; day?: string; message?: string; url?: string };
export type CallProject = { slug: string; title: string; kind: string; summary: string; features: string[]; image: string };
export type Card = { kind: 'projects'; items: CallProject[] } | { kind: 'link'; title: string; text: string; href: string } | { kind: 'slots'; slots: string[] } | { kind: 'list'; title: string; rows: [string, string][]; href: string };
/** `say` is shown, `speak` is read aloud. In Hindi the first is in Roman letters and the second in Devanagari, which voices read well. */
export type Reply = { say: string; speak: string; lang: Lang; draft: Draft; card?: Card; run?: 'send' | 'check'; end?: boolean; /** the language of the voice, when it differs from the conversation */ voice?: Lang; /** no ready answer was found */ unsure?: boolean; /** lets the browser fetch a natural voice for exactly this text */ sign?: string };
/** Joins recorded lines inside `speak`, so that each one keeps its own recording */
export const JOIN = '‖';
export type Turn = { text: string; lang: Lang; draft: Draft; zone: string };
export type World = { now: Date; days: Day[]; projects: CallProject[]; entries: Entry[]; brand: string };
