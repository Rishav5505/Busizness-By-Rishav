'use client';
import { ArrowRight, Check } from 'lucide-react';
import { useActionState, useEffect, useRef, useState } from 'react';
import { bookCall, confirmSubscription, leaveNewsletter, sendCareer, sendMessage, sendProject, subscribe, type FormState } from '@/app/actions';
import { BUDGETS, SERVICES, TIMELINES } from '@/content/site';
import type { Day } from '@/lib/slots';
import { cn } from '@/lib/cn';
import { Button } from './ui/button';
import { Input, Select, Textarea } from './ui/fields';

/** Server action state, plus focus on the first problem or on the thank-you note */
function useForm(action: (s: FormState, f: FormData) => Promise<FormState>, start: Record<string, string> = {}) {
  const [s, act, busy] = useActionState(action, {} as FormState), box = useRef<HTMLDivElement>(null), opened = useRef<HTMLInputElement>(null);
  useEffect(() => { if (opened.current) opened.current.value = String(Date.now()); }, []);
  useEffect(() => { if (s.ok) box.current?.focus(); else if (s.errors) box.current?.querySelector<HTMLElement>('[aria-invalid=true], [data-bad]')?.focus(); }, [s]);
  const v = s.values ?? start;
  return { s, act, busy, box, f: (k: string) => ({ id: k, defaultValue: v[k] ?? '', error: s.errors?.[k]?.[0], key: k + (s.values ? 1 : 0) }), guard: <><div className="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div><input type="hidden" name="opened" ref={opened} defaultValue="" /></> };
}
const Done = ({ box, title, children }: { box: React.Ref<HTMLDivElement>; title: string; children?: React.ReactNode }) => <div ref={box} tabIndex={-1} role="status" className="grid justify-items-start gap-4 py-4 outline-none"><span className="grid size-14 place-items-center rounded-xl bg-good text-night"><Check aria-hidden="true" /></span><h3 className="h-md">{title}</h3>{children}</div>;
const Send = ({ busy, children }: { busy: boolean; children: React.ReactNode }) => <Button disabled={busy} className="w-full sm:w-fit">{busy ? 'Sending' : children}{!busy && <ArrowRight aria-hidden="true" />}</Button>;
const Oops = ({ text }: { text?: string }) => text ? <p role="alert" className="rounded-xl border border-bad/50 px-4 py-3 text-bad">{text}</p> : null;
const Privacy = () => <p className="text-[.95rem] text-soft">We use your details only to reply to you. Read the <a href="/privacy" className="underline underline-offset-4">privacy policy</a>.</p>;

export function ProjectForm({ need = '', message = '' }: { need?: string; message?: string }) {
  const { s, act, busy, box, f, guard } = useForm(sendProject, { need, message });
  if (s.ok) return <Done box={box} title={`Thank you, ${s.name}`}><p className="lead">Your project is saved. We read every enquiry ourselves and reply by email.</p>{s.whatsapp && <Button asChild variant="line"><a href={s.whatsapp} target="_blank" rel="noopener">Continue on WhatsApp</a></Button>}</Done>;
  return <div ref={box}><form action={act} noValidate className="grid gap-5 sm:grid-cols-2">{guard}
    <Input {...f('name')} label="Your name" autoComplete="name" required /><Input {...f('email')} label="Work email" type="email" autoComplete="email" required />
    <Input {...f('business')} label="Company (optional)" autoComplete="organization" /><Input {...f('phone')} label="Phone with country code (optional)" type="tel" autoComplete="tel" />
    <Select {...f('need')} label="What do you need?" empty="Choose one" options={[...SERVICES.map(x => x.title), 'Something else']} required className="sm:col-span-2" />
    <Select {...f('budget')} label="Budget (optional)" empty="Choose a range" options={BUDGETS} /><Select {...f('timeline')} label="When? (optional)" empty="Choose a time" options={TIMELINES} />
    <Textarea {...f('message')} label="About the project" hint="What is the problem, who has it, and what exists today?" rows={message ? 9 : 5} required className="sm:col-span-2" />
    <div className="grid gap-4 sm:col-span-2"><Oops text={s.error} /><Send busy={busy}>Send project</Send><Privacy /></div>
  </form></div>;
}
export function MessageForm() {
  const { s, act, busy, box, f, guard } = useForm(sendMessage);
  if (s.ok) return <Done box={box} title={`Thank you, ${s.name}`}><p className="lead">Your message is saved. We will reply by email.</p>{s.whatsapp && <Button asChild variant="line"><a href={s.whatsapp} target="_blank" rel="noopener">Continue on WhatsApp</a></Button>}</Done>;
  return <div ref={box}><form action={act} noValidate className="grid gap-5 sm:grid-cols-2">{guard}<Input {...f('name')} label="Your name" autoComplete="name" required /><Input {...f('email')} label="Email" type="email" autoComplete="email" required /><Textarea {...f('message')} label="Message" required className="sm:col-span-2" /><div className="grid gap-4 sm:col-span-2"><Oops text={s.error} /><Send busy={busy}>Send message</Send><Privacy /></div></form></div>;
}
export function CareerForm() {
  const { s, act, busy, box, f, guard } = useForm(sendCareer);
  if (s.ok) return <Done box={box} title={`Thank you, ${s.name}`}><p className="lead">We have your details and will write when there is a match.</p></Done>;
  return <div ref={box}><form action={act} noValidate className="grid gap-5 sm:grid-cols-2">{guard}<Input {...f('name')} label="Your name" autoComplete="name" required /><Input {...f('email')} label="Email" type="email" autoComplete="email" required /><Input {...f('need')} label="What do you do?" placeholder="Front-end developer" required /><Input {...f('link')} label="Portfolio or GitHub (optional)" type="url" placeholder="https://" /><Textarea {...f('message')} label="Something you built and are proud of" required className="sm:col-span-2" /><div className="grid gap-4 sm:col-span-2"><Oops text={s.error} /><Send busy={busy}>Send application</Send><Privacy /></div></form></div>;
}

/** Pick a day, pick a time, leave a name. Times show in the visitor's own time zone. */
export function Booking({ days }: { days: Day[] }) {
  const { s, act, busy, box, f, guard } = useForm(bookCall), [zone, setZone] = useState('Asia/Kolkata'), [day, setDay] = useState(0), [slot, setSlot] = useState('');
  useEffect(() => { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z) setZone(z); }, []);
  useEffect(() => { if (s.errors?.startsAt) setSlot(''); }, [s]);
  if (s.ok) return <Done box={box} title={`Booked, ${s.name}`}><p className="lead">{s.when}</p><p className="text-soft">{s.note}</p></Done>;
  const d = days[day]; if (!d) return <p className="lead">All call times for the next two weeks are taken. Send your project and we will find a time by email.</p>;
  return <div ref={box}><form action={act} noValidate className="grid gap-7">{guard}<input type="hidden" name="timezone" value={zone} /><input type="hidden" name="startsAt" value={slot} />
    <fieldset className="field"><legend className="mb-2">Day</legend><div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pt-1 pb-3">{days.map((x, i) => { const t = new Date(`${x.date}T00:00:00Z`), w = (o: Intl.DateTimeFormatOptions) => t.toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' }); return <button type="button" key={x.date} aria-pressed={i === day} onClick={() => { setDay(i); setSlot(''); }} className={cn('grid min-w-20 shrink-0 snap-start rounded-2xl border border-line px-4 py-3 text-center transition-colors', i === day ? 'border-blue bg-blue text-white' : 'hover:bg-ink/10')}><span className="text-[.92rem]">{w({ weekday: 'short' })}</span><strong className="text-[1.4rem] leading-tight font-[540]">{w({ day: 'numeric' })}</strong><span className="text-[.92rem]">{w({ month: 'short' })}</span></button>; })}</div></fieldset>
    <fieldset className="field"><legend className="mb-1">Time</legend><p className="hint mb-2">Shown in {zone.replaceAll('_', ' ')} time. Each call takes 30 minutes.</p><div className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">{d.slots.map(x => { const t = new Date(x), other = t.toLocaleDateString('en-CA', { timeZone: zone }) !== d.date; return <button type="button" key={x} aria-pressed={x === slot} data-bad={s.errors?.startsAt ? '' : undefined} onClick={() => setSlot(x)} className={cn('min-h-12 rounded-xl border border-line px-2 leading-tight tabular-nums transition-colors', x === slot ? 'border-blue bg-blue text-white' : 'hover:bg-ink/10')}>{t.toLocaleTimeString('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit' })}{other && <span className="block text-[.82rem] opacity-80">{t.toLocaleDateString('en-GB', { timeZone: zone, day: 'numeric', month: 'short' })}</span>}</button>; })}</div><span className="err" aria-live="polite">{s.errors?.startsAt && !slot ? s.errors.startsAt[0] : ''}</span></fieldset>
    <div className="grid gap-5 sm:grid-cols-2"><Input {...f('name')} label="Your name" autoComplete="name" required /><Input {...f('email')} label="Email" type="email" autoComplete="email" required /><Textarea {...f('topic')} label="What should we talk about? (optional)" rows={3} className="sm:col-span-2" /></div>
    <div className="grid gap-4"><Oops text={s.error} /><Send busy={busy}>Book the call</Send><Privacy /></div>
  </form></div>;
}

export function Subscribe() {
  const [s, act, busy] = useActionState(subscribe, {} as FormState);
  if (s.ok) return <p role="status" className="flex min-h-14 items-center gap-3 text-good"><Check aria-hidden="true" />{s.note ?? 'You are on the list.'}</p>;
  return <form action={act} noValidate><label htmlFor="news" className="mb-3 block text-soft">New articles by email. No more than two a month.</label><div className="flex max-w-md items-center gap-2 rounded-xl border border-ink/30 p-1.5 focus-within:border-sky"><input id="news" name="email" type="email" autoComplete="email" placeholder="name@company.com" defaultValue={s.values?.email} aria-invalid={Boolean(s.errors)} aria-describedby="news-e" className="min-h-11 w-full bg-transparent px-4 outline-none placeholder:text-soft" /><Button size="icon" variant="light" className="size-11 shrink-0" disabled={busy} aria-label="Subscribe"><ArrowRight aria-hidden="true" /></Button></div><div className="trap" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" aria-label="Leave this empty" /></div><p id="news-e" className="err mt-2 min-h-6" aria-live="polite">{s.errors?.email?.[0] ?? s.error}</p></form>;
}
export function NewsletterChoice({ token }: { token: string }) {
  const [a, yes, b1] = useActionState(confirmSubscription, {} as FormState), [b, no, b2] = useActionState(leaveNewsletter, {} as FormState), msg = b.ok ? b.note : a.note ?? a.error;
  return <div className="grid gap-6"><p role="status" className="lead min-h-8">{msg}</p>{!a.ok && !b.ok && <div className="flex flex-wrap gap-3"><form action={yes}><input type="hidden" name="token" value={token} /><Button disabled={b1}>Confirm my address</Button></form><form action={no}><input type="hidden" name="token" value={token} /><Button variant="line" disabled={b2}>Remove me</Button></form></div>}</div>;
}
