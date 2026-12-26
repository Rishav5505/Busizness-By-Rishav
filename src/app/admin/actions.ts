'use server';
import { eq } from 'drizzle-orm';
import { updateTag, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDb } from '@/db';
import { admins, enquiries, media, plans, projects, settings, STATUSES } from '@/db/schema';
import { allow, endSession, requireAdmin, startSession } from '@/lib/auth';
import { SETTING_KEYS } from '@/lib/data';
import { checkPassword, hashPassword } from '@/lib/password';
import { slugify } from '@/lib/util';

export type State = { error?: string; saved?: boolean };
const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const lines = (s: string) => s.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12);
const id = (f: FormData) => z.coerce.number().int().positive().parse(f.get('id'));

/* ---- Login ---- */
export async function login(_: State, f: FormData): Promise<State> {
  if (!(await allow('login', 8, 15))) return { error: 'Too many tries. Wait 15 minutes and try again.' };
  const [a] = await (await getDb()).select().from(admins).where(eq(admins.email, str(f, 'email').toLowerCase())).limit(1);
  // Same work and same message for an unknown email, so nobody can test which emails exist
  const good = await checkPassword(String(f.get('password') ?? ''), a?.passwordHash ?? (await hashPassword('no such admin')));
  if (!a || !good) return { error: 'That email and password do not match.' };
  await startSession(a.id);
  redirect('/admin');
}
export async function logout() { await endSession(); redirect('/admin/login'); }

/* ---- Enquiries ---- */
export async function saveEnquiry(f: FormData) {
  await requireAdmin();
  const status = z.enum(STATUSES).parse(f.get('status'));
  await (await getDb()).update(enquiries).set({ status, note: str(f, 'note').slice(0, 2000) }).where(eq(enquiries.id, id(f)));
  revalidatePath('/admin');
}
export async function deleteEnquiry(f: FormData) {
  await requireAdmin();
  await (await getDb()).delete(enquiries).where(eq(enquiries.id, id(f)));
  revalidatePath('/admin');
}

/* ---- Projects ---- */
const link = z.string().max(500).refine(s => !s || /^https?:\/\/[^\s]+$/.test(s) || /^\/(?!\/)[\w./-]+$/.test(s), 'Links must start with https://');
const projectSchema = z.object({
  title: z.string().min(2, 'Enter a title').max(80), kind: z.string().min(2, 'Enter the type of business').max(60), summary: z.string().max(400, 'Keep the summary under 400 characters'),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Pick a colour'), liveUrl: link, repoUrl: link, sort: z.coerce.number().int().min(0).max(9999),
});

async function upload(f: FormData, key: string) {
  const file = f.get(key);
  if (!(file instanceof File) || !file.size) return undefined;
  if (file.size > 1.8 * 1024 * 1024) throw new Error('Each image must be under 1.8 MB');
  const b = Buffer.from(await file.arrayBuffer()); // trust the bytes, not the file name
  const mime = b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'image/jpeg' : b.subarray(0, 4).toString('hex') === '89504e47' ? 'image/png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : null;
  if (!mime) throw new Error('Use a JPG, PNG or WebP image');
  const [m] = await (await getDb()).insert(media).values({ mime, data: b.toString('base64') }).returning({ id: media.id });
  return `/media/${m.id}`;
}
async function dropImage(url: string) {
  if (url.startsWith('/media/')) await (await getDb()).delete(media).where(eq(media.id, url.slice(7)));
}
async function freeSlug(title: string) {
  const db = await getDb(), base = slugify(title);
  for (let n = 1; ; n++) { const slug = n === 1 ? base : `${base}-${n}`; if (!(await db.$count(projects, eq(projects.slug, slug)))) return slug; }
}

export async function saveProject(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  const got = projectSchema.safeParse(Object.fromEntries(['title', 'kind', 'summary', 'color', 'liveUrl', 'repoUrl', 'sort'].map(k => [k, str(f, k)])));
  if (!got.success) return { error: got.error.issues[0].message };
  const db = await getDb(), pid = Number(f.get('id')) || 0;
  try {
    const image = await upload(f, 'image'), phoneImage = await upload(f, 'phoneImage');
    const row = { ...got.data, features: lines(str(f, 'features')), published: f.get('published') === 'on', isDemo: f.get('isDemo') === 'on', ...(image && { image }), ...(phoneImage && { phoneImage }) };
    if (pid) {
      const [old] = await db.select().from(projects).where(eq(projects.id, pid));
      if (!old) return { error: 'This project no longer exists' };
      await db.update(projects).set(row).where(eq(projects.id, pid));
      if (image) await dropImage(old.image);
      if (phoneImage) await dropImage(old.phoneImage);
    } else await db.insert(projects).values({ ...row, slug: await freeSlug(row.title) });
  } catch (e) { return { error: e instanceof Error && /image/i.test(e.message) ? e.message : 'The project was not saved. Try again.' }; }
  updateTag('projects');
  redirect('/admin/projects');
}
export async function deleteProject(f: FormData) {
  await requireAdmin();
  const [old] = await (await getDb()).delete(projects).where(eq(projects.id, id(f))).returning();
  if (old) { await dropImage(old.image); await dropImage(old.phoneImage); }
  updateTag('projects'); redirect('/admin/projects');
}

/* ---- GitHub import ---- */
export type Repo = { name: string; description: string; url: string; home: string; language: string };
export type RepoState = { error?: string; user?: string; repos?: Repo[] };
export async function findRepos(_: RepoState, f: FormData): Promise<RepoState> {
  await requireAdmin();
  const user = str(f, 'user').replace(/^https?:\/\/(www\.)?github\.com\//, '').replace(/\/.*$/, '');
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(user)) return { error: 'Enter a GitHub username, such as octocat' };
  try {
    const r = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated`, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'nukkad-web' }, signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (r.status === 404) return { error: `GitHub has no user called ${user}` };
    if (!r.ok) return { error: 'GitHub is not answering right now. Try again in a few minutes.' };
    const list = (await r.json()) as { fork: boolean; name: string; description: string | null; html_url: string; homepage: string | null; language: string | null }[];
    return { user, repos: list.filter(x => !x.fork).map(x => ({ name: x.name, description: x.description ?? '', url: x.html_url, home: /^https?:\/\//.test(x.homepage ?? '') ? x.homepage! : '', language: x.language ?? '' })) };
  } catch { return { error: 'Could not reach GitHub. Check the connection and try again.' }; }
}
export async function importRepo(f: FormData) {
  await requireAdmin();
  const title = str(f, 'name').replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase()).slice(0, 80) || 'Project';
  const [p] = await (await getDb()).insert(projects).values({ slug: await freeSlug(title), title, kind: 'Website', summary: str(f, 'description').slice(0, 400), repoUrl: link.parse(str(f, 'url')), liveUrl: link.parse(str(f, 'home')), sort: 5 }).returning({ id: projects.id });
  redirect(`/admin/projects/${p.id}`); // stays hidden until you add a screenshot and publish it
}

/* ---- Plans and settings ---- */
export async function savePlan(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  const got = z.object({ name: z.string().min(2, 'Enter a plan name').max(40), price: z.coerce.number('Enter a price').int('Use a whole number').min(0).max(1e8), blurb: z.string().max(120) }).safeParse({ name: str(f, 'name'), price: str(f, 'price').replace(/[₹,\s]/g, ''), blurb: str(f, 'blurb') });
  if (!got.success) return { error: got.error.issues[0].message };
  await (await getDb()).update(plans).set({ ...got.data, startsAt: f.get('startsAt') === 'on', features: lines(str(f, 'features')) }).where(eq(plans.id, id(f)));
  updateTag('plans'); revalidatePath('/admin/settings');
  return { saved: true };
}
export async function saveSettings(_: State, f: FormData): Promise<State> {
  await requireAdmin();
  const db = await getDb(), wa = str(f, 'whatsapp').replace(/\D/g, ''), mail = str(f, 'email');
  if (wa && (wa.length < 10 || wa.length > 15)) return { error: 'The WhatsApp number needs at least 10 digits' };
  if (mail && !z.email().safeParse(mail).success) return { error: 'Check the email address' };
  for (const key of SETTING_KEYS) { const value = str(f, key).slice(0, 200); await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } }); }
  updateTag('settings'); revalidatePath('/admin/settings');
  return { saved: true };
}
