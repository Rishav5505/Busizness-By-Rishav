'use client';
import { ArrowRight, Check, Printer } from 'lucide-react';
import { useActionState, useEffect, useRef, useState } from 'react';
import type { FormState } from '@/app/actions';
import { acceptQuote, declineQuote, sendReview, sendRoomMessage } from '@/app/room-actions';
import { Button } from './ui/button';
import { Input, Textarea } from './ui/fields';

const useRoomForm = (action: (s: FormState, f: FormData) => Promise<FormState>) => {
  const [s, act, busy] = useActionState(action, {} as FormState), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (s.errors) box.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(); }, [s]);
  return { s, act, busy, box, f: (k: string) => ({ id: k, defaultValue: s.values?.[k] ?? '', error: s.errors?.[k]?.[0] }) };
};
const Tick = ({ id, error, children }: { id: string; error?: string; children: React.ReactNode }) => <div><label className="flex cursor-pointer items-start gap-3"><input type="checkbox" id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={`${id}-e`} className="mt-1 size-5.5 shrink-0 accent-blue" /><span>{children}</span></label><span id={`${id}-e`} className="err" aria-live="polite">{error}</span></div>;

export function RoomMessage({ token }: { token: string }) {
  const { s, act, busy, box, f } = useRoomForm(sendRoomMessage), [n, setN] = useState(0);
  useEffect(() => { if (s.ok) setN(x => x + 1); }, [s]);
  return <div ref={box}><form action={act} noValidate className="grid gap-4"><input type="hidden" name="token" value={token} /><Textarea key={n} {...f('body')} label="Write to us" rows={3} placeholder="A question, a change or a file link" />{s.error && <p role="alert" className="text-bad">{s.error}</p>}<div className="flex items-center gap-5"><Button size="md" disabled={busy}>{busy ? 'Sending' : 'Send'}{!busy && <ArrowRight aria-hidden="true" />}</Button><span role="status" className="text-good">{s.ok && !busy ? 'Sent' : ''}</span></div></form></div>;
}
export function ReviewForm({ token, client }: { token: string; client: string }) {
  const { s, act, busy, box, f } = useRoomForm(sendReview);
  if (s.ok) return <p role="status" className="flex items-center gap-3 text-good"><Check aria-hidden="true" />Thank you, {s.name}. We read it right away.</p>;
  return <div ref={box}><form action={act} noValidate className="grid gap-5 sm:grid-cols-2"><input type="hidden" name="token" value={token} /><Input {...f('name')} label="Your name" defaultValue={s.values?.name ?? client} autoComplete="name" /><Input {...f('role')} label="Role and company (optional)" /><Textarea {...f('quote')} label="How was it to work with us?" hint="Say it the way you would to a friend, also what could be better." rows={4} className="sm:col-span-2" /><div className="grid gap-5 sm:col-span-2"><Tick id="agree" error={s.errors?.agree?.[0]}>You may show this review with my name on your website.</Tick>{s.error && <p role="alert" className="text-bad">{s.error}</p>}<Button size="md" disabled={busy} className="w-fit">{busy ? 'Sending' : 'Send review'}</Button></div></form></div>;
}
export function QuoteAnswer({ token, total }: { token: string; total: string }) {
  const { s, act, busy, box, f } = useRoomForm(acceptQuote), [d, no, wait] = useActionState(declineQuote, {} as FormState), [sure, setSure] = useState(false);
  return <div ref={box} className="print:hidden"><h2 className="h-md mb-5">Accept this quote</h2><form action={act} noValidate className="grid gap-5"><input type="hidden" name="token" value={token} /><Input {...f('name')} label="Your full name" autoComplete="name" className="max-w-md" /><Tick id="agree" error={s.errors?.agree?.[0]}>I accept this quote for {total} on behalf of my company.</Tick>{(s.error ?? d.error) && <p role="alert" className="text-bad">{s.error ?? d.error}</p>}<Button disabled={busy || wait} className="w-fit">{busy ? 'Saving' : 'Accept the quote'}{!busy && <Check aria-hidden="true" />}</Button></form>
    <form action={no} className="mt-6"><input type="hidden" name="token" value={token} />{sure ? <span className="flex flex-wrap items-center gap-4"><Button size="md" variant="line" disabled={wait}>Yes, decline it</Button><button type="button" className="min-h-11 underline underline-offset-4" onClick={() => setSure(false)}>Go back</button></span> : <button key="ask" type="button" className="min-h-11 text-soft underline underline-offset-4" onClick={() => setSure(true)}>This is not right for me</button>}</form></div>;
}
export const PrintButton = () => <Button type="button" variant="line" size="md" className="print:hidden" onClick={() => print()}><Printer aria-hidden="true" />Print or save as PDF</Button>;
