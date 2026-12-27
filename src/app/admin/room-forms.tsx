'use client';
import { useActionState, useEffect, useState } from 'react';
import { CURRENCIES, STEPS } from '@/content/rooms';
import type { Quote, Room } from '@/db/schema';
import { money, toCents, totals } from '@/lib/money';
import type { State } from './actions';
import { Submit } from './forms';
import { postUpdate, saveQuote, saveRoom } from './room-actions';

const Note = ({ s }: { s: State }) => <p role="status" className={s.error ? 'err' : 'ok'} style={{ minHeight: 26 }}>{s.error ?? (s.saved ? 'Saved' : '')}</p>;
const F = ({ id, label, ...p }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) => <div className="f"><label htmlFor={id}>{label}</label><input id={id} name={id} {...p} /></div>;

export function CopyLink({ url, whatsapp }: { url: string; whatsapp?: string }) {
  const [ok, set] = useState(false);
  return <div className="copy"><input readOnly aria-label="Private link" value={url} onFocus={e => e.target.select()} /><button type="button" className="btn" onClick={() => navigator.clipboard.writeText(url).then(() => { set(true); setTimeout(() => set(false), 2000); }).catch(() => {})}>{ok ? 'Copied' : 'Copy link'}</button>{whatsapp && <a className="link" target="_blank" rel="noopener" href={whatsapp}>Send on WhatsApp</a>}</div>;
}
export function RoomForm({ r }: { r?: Room }) {
  const [s, act] = useActionState(saveRoom, {} as State), [v, set] = useState({ title: r?.title ?? '', client: r?.client ?? '', email: r?.email ?? '', summary: r?.summary ?? '', stage: String(r?.stage ?? 0), nextStep: r?.nextStep ?? '', due: r?.due ?? '', previewUrl: r?.previewUrl ?? '' }), [open, setOpen] = useState(r?.open ?? true);
  const b = (k: keyof typeof v) => ({ id: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => set({ ...v, [k]: e.target.value }) });
  return <form action={act} className="item"><input type="hidden" name="id" value={r?.id ?? ''} /><div className="two"><F label="Project name" {...b('title')} required /><F label="Client name" {...b('client')} required /><F label="Client email (optional)" type="email" {...b('email')} /></div><F label="One line about the project (optional)" {...b('summary')} />
    <div className="two"><div className="f"><label htmlFor="stage">Current step</label><select name="stage" {...b('stage')}>{STEPS.map(([t], i) => <option key={t} value={i}>{i + 1}. {t}</option>)}</select></div><F label="What happens next (optional)" {...b('nextStep')} /><F label="Planned day (optional)" type="date" {...b('due')} /></div><F label="Link to the current version (optional)" placeholder="https://" {...b('previewUrl')} />
    {r && <label className="check"><input type="checkbox" name="open" checked={open} onChange={e => setOpen(e.target.checked)} />The client can open this room</label>}<Note s={s} /><Submit>{r ? 'Save' : 'Open the room'}</Submit></form>;
}
export function UpdateForm({ id, mail }: { id: number; mail: boolean }) {
  const [s, act] = useActionState(postUpdate, {} as State), [t, set] = useState(''); useEffect(() => { if (s.saved) set(''); }, [s]);
  return <form action={act}><input type="hidden" name="id" value={id} /><div className="f"><label htmlFor="body">Write an update for the client</label><textarea id="body" name="body" rows={3} value={t} onChange={e => set(e.target.value)} /></div><p className="soft">{mail ? 'The client also gets it by email.' : 'The client sees it in the room. No email goes out, so tell them yourself.'}</p><Note s={s} /><Submit>Post update</Submit></form>;
}
export function QuoteForm({ q, roomId }: { q?: Quote; roomId: number }) {
  const [s, act] = useActionState(saveQuote, {} as State), [v, set] = useState({ title: q?.title ?? '', currency: q?.currency ?? 'INR', taxPercent: String(q?.taxPercent ?? 0), note: q?.note ?? '', validUntil: q?.validUntil ?? '' }), [lines, setLines] = useState((q?.lines ?? [{ name: '', cents: -1 }]).map((l, i) => ({ k: i, name: l.name, price: l.cents < 0 ? '' : String(l.cents / 100) }))), p = `q${q?.id ?? 'new'}-`;
  const b = (k: keyof typeof v) => ({ id: p + k, name: k, value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set({ ...v, [k]: e.target.value }) }), edit = (k: number, x: object) => setLines(lines.map(l => l.k === k ? { ...l, ...x } : l)), sum = totals(lines.map(l => ({ name: l.name, cents: toCents(l.price) ?? 0 })), Number(v.taxPercent) || 0).sum;
  return <form action={act}><input type="hidden" name="id" value={q?.id ?? ''} /><input type="hidden" name="roomId" value={roomId} /><F label="Title of the quote" {...b('title')} required />
    <fieldset className="lines"><legend>Work and price</legend>{lines.map((l, i) => <div key={l.k}><input name="name" aria-label={`Line ${i + 1}, work`} placeholder="Design and build of the website" value={l.name} onChange={e => edit(l.k, { name: e.target.value })} /><input name="price" aria-label={`Line ${i + 1}, price`} placeholder="0" inputMode="decimal" value={l.price} onChange={e => edit(l.k, { price: e.target.value })} /><button type="button" className="danger" aria-label={`Remove line ${i + 1}`} disabled={lines.length < 2} onClick={() => setLines(lines.filter(y => y.k !== l.k))}>Remove</button></div>)}<button type="button" className="link" onClick={() => setLines([...lines, { k: Math.max(...lines.map(l => l.k)) + 1, name: '', price: '' }])}>Add a line</button></fieldset>
    <div className="two"><div className="f"><label htmlFor={p + 'currency'}>Currency</label><select {...b('currency')}>{CURRENCIES.map(c => <option key={c}>{c}</option>)}</select></div><F label="Tax in percent" inputMode="numeric" {...b('taxPercent')} /><F label="Open until (optional)" type="date" {...b('validUntil')} /></div><div className="f"><label htmlFor={p + 'note'}>Terms and notes (optional)</label><textarea rows={3} {...b('note')} /></div>
    <p><strong>Total {money(sum, v.currency)}</strong></p><Note s={s} /><div className="row" style={{ justifyContent: 'flex-start', marginBottom: 0 }}><button className="btn" name="send" value="yes">{q?.status === 'sent' ? 'Save and send again' : 'Save and send'}</button><button className="link" name="send" value="">{q?.status === 'sent' ? 'Take back to draft' : 'Save as draft'}</button></div></form>;
}
