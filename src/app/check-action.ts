'use server';
import { allow } from '@/lib/auth';
import { checkup, type Check } from '@/lib/checkup';
import { fetchPage, PageError } from '@/lib/fetch-page';

export type CheckState = { error?: string; url?: string; checks?: Check[]; at?: number };
export async function runCheck(_: CheckState, f: FormData): Promise<CheckState> {
  const raw = String(f.get('url') ?? '').trim().slice(0, 300), url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  if (!/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url)) return { error: 'Enter an address like yourshop.com', url: raw };
  try {
    if (!(await allow('check', 12, 60))) return { error: 'You have checked many websites already. Please try again in an hour.', url: raw };
    let page; try { page = await fetchPage(url); } catch (e) { if (raw === url || !(e instanceof PageError)) throw e; page = await fetchPage(`http://${raw}`); } // an old website may have no https at all
    if (page.html && !/<(html|head|body|title|!doctype)/i.test(page.html.slice(0, 5000))) return { error: 'That address opens a file, not a web page.', url: raw };
    return { url: page.url, checks: checkup(page), at: Date.now() };
  } catch (e) { if (e instanceof PageError) return { error: e.message, url: raw }; console.error('check failed', e); return { error: 'The check did not finish. Please try again.', url: raw }; }
}
