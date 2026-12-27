/** Four blocks, one of them lifted out and lit */
export const Logo = ({ className }: { className?: string }) => <svg viewBox="0 0 32 32" className={className} aria-hidden="true"><rect x="2" y="12" width="8.5" height="8.5" rx="2" fill="currentColor" /><rect x="2" y="21.5" width="8.5" height="8.5" rx="2" fill="currentColor" /><rect x="11.5" y="21.5" width="8.5" height="8.5" rx="2" fill="currentColor" /><rect x="17.5" y="3" width="11.5" height="11.5" rx="2.6" fill="var(--color-blue)" /></svg>;
/** The name on two lines: the first word fine, the rest heavy */
export function Lockup({ brand }: { brand: string }) {
  const [a, ...b] = brand.split(' ');
  return <span className="big caps grid text-[1.22rem] leading-[.86]!">{b.length > 0 && <span className="alt text-ink!">{a}</span>}<span>{b.length ? b.join(' ') : a}</span></span>;
}
