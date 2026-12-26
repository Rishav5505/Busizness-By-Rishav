'use client';
import { useActionState, useEffect, useRef } from 'react';
import { sendEnquiry, type EnquiryState } from '@/app/actions';

export function EnquiryForm({ kinds, plans, need = '', plan = '' }: { kinds: string[]; plans: string[]; need?: string; plan?: string }) {
  const [s, act, busy] = useActionState<EnquiryState, FormData>(sendEnquiry, {});
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (s.ok) box.current?.focus(); else if (s.errors) box.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(); }, [s]);
  const v = s.values ?? { need, plan }, bad = (k: string) => s.errors?.[k]?.[0];
  const input = (k: string, label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="f"><label htmlFor={k}>{label}</label><input id={k} name={k} defaultValue={v[k]} aria-invalid={!!bad(k)} aria-describedby={`${k}-e`} {...extra} /><span className="err" id={`${k}-e`}>{bad(k)}</span></div>
  );
  const select = (k: string, label: string, first: string, all: string[]) => (
    <div className="f"><label htmlFor={k}>{label}</label><select id={k} name={k} defaultValue={v[k]} key={v[k]}><option value="">{first}</option>{all.map(x => <option key={x}>{x}</option>)}</select></div>
  );
  if (s.ok) return (
    <div className="sheet sent" ref={box} tabIndex={-1} role="status"><h3>Got it, {s.name}</h3><p>Your enquiry is saved. We will call you on the number you gave.</p>{s.whatsapp && <><p>Want to talk sooner?</p><a className="btn" href={s.whatsapp} target="_blank" rel="noopener">Continue on WhatsApp</a></>}</div>
  );
  return (
    <div className="sheet" ref={box}><form action={act} noValidate>
      <div className="two">{input('name', 'Your name', { autoComplete: 'name', required: true })}{input('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel', required: true })}</div>
      {input('business', 'Business name and city', { autoComplete: 'organization', required: true })}
      <div className="two">{select('need', 'Type of business', 'Something else', kinds)}{select('plan', 'Plan', 'Help me choose', plans)}</div>
      <div className="f"><label htmlFor="message">What should the website do? (optional)</label><textarea id="message" name="message" rows={4} defaultValue={v.message} aria-invalid={!!bad('message')} /><span className="err">{bad('message')}</span></div>
      <div className="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {s.error && <p className="err" role="alert" style={{ marginBottom: 14 }}>{s.error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Sending' : 'Send enquiry'}</button>
    </form></div>
  );
}
