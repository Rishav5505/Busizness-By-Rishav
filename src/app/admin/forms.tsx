'use client';
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { LIGHTS, TYPEFACES } from '@/content/look';
import type { Post, Project } from '@/db/schema';
import type { Settings } from '@/lib/data';
import { deletePost, deleteProject, findRepos, importRepo, login, savePost, saveProject, saveSettings, type RepoState, type State } from './actions';

export function Submit({ children }: { children: React.ReactNode }) { const { pending } = useFormStatus(); return <button className="btn" disabled={pending}>{pending ? 'Working' : children}</button>; }
/** Asks once more before deleting */
export function Confirm({ children }: { children: React.ReactNode }) {
  const [sure, set] = useState(false);
  return sure ? <span key="sure"><button type="submit" className="danger">Yes, delete for ever</button><button type="button" className="danger" style={{ color: 'inherit' }} onClick={() => set(false)}>Keep it</button></span> : <button key="ask" type="button" className="danger" onClick={() => set(true)}>{children}</button>;
}
const Note = ({ s }: { s: State }) => <p role="status" className={s.error ? 'err' : 'ok'} style={{ minHeight: 26 }}>{s.error ?? (s.saved ? 'Saved' : '')}</p>;
const F = ({ id, label, ...p }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) => <div className="f"><label htmlFor={id}>{label}</label><input id={id} {...p} /></div>;

function useKept(action: (s: State, f: FormData) => Promise<State>) {
  const [s, act, busy] = useActionState(action, {} as State);
  return { s, form: { action: act }, busy };
}

export function LoginForm() {
  const { s, form } = useKept(login);
  return <form {...form} className="item login"><h1 style={{ marginBottom: 20 }}>Sign in</h1><F id="email" name="email" label="Email" type="email" autoComplete="username" required /><F id="password" name="password" label="Password" type="password" autoComplete="current-password" required /><Note s={s} /><Submit>Sign in</Submit></form>;
}

export function ProjectForm({ p }: { p?: Project }) {
  const [v, set] = useState({ title: p?.title ?? '', kind: p?.kind ?? '', summary: p?.summary ?? '', features: p?.features.join('\n') ?? '', challenge: p?.challenge ?? '', approach: p?.approach ?? '', stack: p?.stack.join('\n') ?? '', color: p?.color ?? '#3d6bff', liveUrl: p?.liveUrl ?? '', repoUrl: p?.repoUrl ?? '', sort: String(p?.sort ?? 5) });
  const [on, setOn] = useState({ published: p?.published ?? true, isDemo: p?.isDemo ?? false });
  const { s, form } = useKept(saveProject);
  const b = (k: keyof typeof v) => ({ id: k, name: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ ...v, [k]: e.target.value }) });
  return (<>
    <h1 style={{ marginBottom: 20 }}>{p ? p.title : 'Add a project'}</h1>
    <form {...form} className="item"><input type="hidden" name="id" value={p?.id ?? ''} />
      <div className="two"><F label="Title" {...b('title')} required /><F label="Type of business" {...b('kind')} placeholder="Restaurant" required /></div>
      <div className="f"><label htmlFor="summary">Summary</label><textarea rows={2} {...b('summary')} /></div><div className="f"><label htmlFor="features">What it does, one per line</label><textarea rows={5} {...b('features')} /></div>
      <div className="two"><div className="f"><label htmlFor="challenge">Case study: the problem</label><textarea rows={5} {...b('challenge')} /></div><div className="f"><label htmlFor="approach">Case study: what you built</label><textarea rows={5} {...b('approach')} /></div></div><div className="f"><label htmlFor="stack">Technologies, one per line</label><textarea rows={4} {...b('stack')} /></div>
      <div className="two"><F label="Website link" {...b('liveUrl')} placeholder="https://" /><F label="GitHub link (optional)" {...b('repoUrl')} placeholder="https://github.com/" /></div>
      <div className="two"><div className="f"><label htmlFor="image">Computer screenshot, 16:10</label>{p?.image && <img src={p.image} alt="Current" width={180} />}<input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" /></div><div className="f"><label htmlFor="phoneImage">Phone screenshot, 1:2</label>{p?.phoneImage && <img src={p.phoneImage} alt="Current" width={60} />}<input id="phoneImage" name="phoneImage" type="file" accept="image/jpeg,image/png,image/webp" /></div></div>
      <div className="two"><div className="f"><label htmlFor="color">Background colour</label><input type="color" {...b('color')} /></div><F label="Position (small numbers come first)" {...b('sort')} inputMode="numeric" /></div>
      {([['published', 'Show on the website'], ['isDemo', 'Mark as a demo']] as const).map(([k, t]) => <label className="check" key={k}><input type="checkbox" name={k} checked={on[k]} onChange={e => setOn({ ...on, [k]: e.target.checked })} />{t}</label>)}
      <Note s={s} /><Submit>Save project</Submit></form>
    {p && <form action={deleteProject}><input type="hidden" name="id" value={p.id} /><Confirm>Delete project</Confirm></form>}
  </>);
}

export function GithubImport({ have }: { have: string[] }) {
  const [s, act] = useActionState<RepoState, FormData>(findRepos, {}), [user, setUser] = useState('');
  return (<section className="item"><h2>Bring in your websites from GitHub</h2><p className="soft" style={{ margin: '6px 0 14px' }}>Shows your public repositories. Each one you add stays hidden until you give it a screenshot and publish it.</p>
    <form action={act} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'end' }}><div style={{ flex: '1 1 220px', maxWidth: 360 }}><F id="user" name="user" label="GitHub username" value={user} onChange={e => setUser(e.target.value)} autoComplete="off" /></div><div className="f"><Submit>Find websites</Submit></div></form>
    {s.error && <p className="err" role="alert">{s.error}</p>}{s.repos?.length === 0 && <p>{s.user} has no public repositories.</p>}
    {s.repos?.map(r => <div className="ln" key={r.url}><div><strong>{r.name}</strong> <span className="soft">{r.language}</span><br /><span className="soft">{r.description || r.home}</span></div>{have.includes(r.url) ? <span className="ok">Added</span> : <form action={importRepo}>{Object.entries({ name: r.name, description: r.description, url: r.url, home: r.home }).map(([k, x]) => <input key={k} type="hidden" name={k} value={x} />)}<Submit>Add</Submit></form>}</div>)}
  </section>);
}

export function PostForm({ p }: { p?: Post }) {
  const { s, form } = useKept(savePost), [on, setOn] = useState(p?.published ?? false);
  const [v, set] = useState({ title: p?.title ?? '', slug: p?.slug ?? '', topic: p?.topic ?? '', excerpt: p?.excerpt ?? '', body: p?.body ?? '', date: (p?.publishedAt ?? new Date()).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) });
  const b = (k: keyof typeof v) => ({ id: k, name: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ ...v, [k]: e.target.value }) });
  return (<>
    <h1 style={{ marginBottom: 20 }}>{p ? 'Edit article' : 'New article'}</h1>
    <form {...form} className="item"><input type="hidden" name="id" value={p?.id ?? ''} /><F label="Title" {...b('title')} required />
      <div className="two"><F label="Address (empty: made from the title)" {...b('slug')} /><F label="Topic" {...b('topic')} /><F label="Date" type="date" {...b('date')} /></div>
      <div className="f"><label htmlFor="excerpt">Summary</label><textarea rows={2} {...b('excerpt')} /></div>
      <div className="f"><label htmlFor="body">Article</label><p className="soft">Markdown: ## for a heading, - for a list, **bold**, [text](https://link).</p><textarea rows={22} {...b('body')} /></div>
      <label className="check"><input type="checkbox" name="published" checked={on} onChange={e => setOn(e.target.checked)} />Show on the website</label><Note s={s} /><Submit>Save article</Submit></form>
    {p && <form action={deletePost}><input type="hidden" name="id" value={p.id} /><Confirm>Delete article</Confirm></form>}
  </>);
}

export function SettingsForm({ s: start }: { s: Settings }) {
  const { s, form } = useKept(saveSettings), [v, set] = useState(start);
  const b = (k: keyof Settings) => ({ id: k, name: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ ...v, [k]: e.target.value }) });
  return <form {...form} className="item"><div className="two"><F label="Business name" {...b('brand')} /><F label="WhatsApp number" {...b('whatsapp')} inputMode="tel" /><F label="Phone number shown on the site" {...b('phone')} inputMode="tel" /><F label="Email" {...b('email')} type="email" /></div><F label="Address (optional)" {...b('address')} /><F label="Your own booking link, such as cal.com (optional)" {...b('booking')} /><p className="soft">With a link here, visitors book there. Without one, they use the calendar built into this site.</p><div className="two"><F label="LinkedIn link" {...b('linkedin')} /><F label="GitHub link" {...b('github')} /><F label="Instagram link" {...b('instagram')} /></div><p className="soft">Anything you leave empty is not shown on the website.</p>
    <fieldset className="pick"><legend>Typeface of the website</legend>{TYPEFACES.map(([k, n]) => <label key={k} data-type={k}><input type="radio" name="typeface" value={k} checked={v.typeface === k} onChange={() => set({ ...v, typeface: k })} /><span className="big">We turn ideas into software</span><span>{n}. Body text looks like this.</span></label>)}</fieldset>
    <fieldset className="pick small"><legend>Colour of the light</legend>{LIGHTS.map(([k, n, c]) => <label key={k}><input type="radio" name="light" value={k} checked={v.light === k} onChange={() => set({ ...v, light: k })} /><span className="dot" style={{ background: c }} />{n}</label>)}</fieldset><Note s={s} /><Submit>Save details</Submit></form>;
}
