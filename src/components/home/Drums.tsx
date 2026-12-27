import { STACK } from '@/content/site';

/** Two rings of tools that turn in opposite directions. Point at one to stop it. */
export function Drums() {
  const all = STACK.flatMap(g => g.items.map(x => x.name)), cut = Math.ceil(all.length / 2);
  return <div className="drums">{[all.slice(0, cut), all.slice(cut)].map((g, k) => <ul key={k} className={k ? 'drum back' : 'drum'} style={{ '--n': g.length } as React.CSSProperties}>{g.map((x, i) => <li key={x} className="big" style={{ '--i': i } as React.CSSProperties}>{x}</li>)}</ul>)}</div>;
}
