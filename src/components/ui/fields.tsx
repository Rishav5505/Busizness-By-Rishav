import { cn } from '@/lib/cn';

type Base = { id: string; label: string; error?: string; hint?: string; className?: string };
const Wrap = ({ id, label, error, hint, className, children }: Base & { children: React.ReactNode }) => <div className={cn('field', className)}><label htmlFor={id}>{label}</label>{children}{hint && !error && <span className="hint" id={`${id}-n`}>{hint}</span>}<span className="err" id={`${id}-e`} aria-live="polite">{error}</span></div>;
const aria = ({ id, error, hint }: Base) => ({ id, name: id, 'aria-invalid': Boolean(error), 'aria-describedby': `${id}-e${hint && !error ? ` ${id}-n` : ''}` });

export const Input = ({ label, error, hint, className, ...p }: Base & React.ComponentProps<'input'>) => <Wrap {...{ id: p.id, label, error, hint, className }}><input className="input" {...aria({ id: p.id, label, error, hint })} {...p} /></Wrap>;
export const Textarea = ({ label, error, hint, className, ...p }: Base & React.ComponentProps<'textarea'>) => <Wrap {...{ id: p.id, label, error, hint, className }}><textarea className="input" rows={5} {...aria({ id: p.id, label, error, hint })} {...p} /></Wrap>;
export const Select = ({ label, error, hint, className, options, empty, ...p }: Base & { options: readonly string[]; empty: string } & React.ComponentProps<'select'>) => <Wrap {...{ id: p.id, label, error, hint, className }}><select className="input" {...aria({ id: p.id, label, error, hint })} {...p}><option value="">{empty}</option>{options.map(o => <option key={o}>{o}</option>)}</select></Wrap>;
