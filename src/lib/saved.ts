'use client';
import { useSyncExternalStore } from 'react';

const KEY = 'saved-projects', NONE: string[] = [], calls = new Set<() => void>(); let raw: string | null = null, list = NONE;
/** The list stays in this browser. A visitor without storage can still save for as long as the page is open. */
const read = () => { try { const now = localStorage.getItem(KEY); if (now !== raw) { raw = now; const x: unknown = JSON.parse(now ?? '[]'); list = Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string').slice(0, 30) : NONE; } } catch { /* keep the list in memory */ } return list; };
const subscribe = (f: () => void) => { calls.add(f); addEventListener('storage', f); return () => { calls.delete(f); removeEventListener('storage', f); }; };
export const useSaved = () => useSyncExternalStore(subscribe, read, () => NONE);
export function toggleSaved(slug: string) { const now = read(); list = now.includes(slug) ? now.filter(s => s !== slug) : [...now, slug]; try { localStorage.setItem(KEY, raw = JSON.stringify(list)); } catch { /* private mode */ } calls.forEach(f => f()); }
