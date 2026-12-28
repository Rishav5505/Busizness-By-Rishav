/** Loose blocks that float at the edges of a section, clear of the text. Plain CSS 3D, so they cost almost nothing. */
const SETS: Record<string, [x: number, y: number, size: number, speed: number, soft?: number][]> = {
  a: [[-2.5, 34, 74, 1.5], [96, 30, 118, 2.4, 3], [88, 4, 42, .9]],
  b: [[96, 8, 66, 1.4], [-5, 62, 128, 2.5, 4], [50, 97, 32, .5]],
  d: [[-3, 60, 92, 1.5], [97, 40, 118, 2.4, 3], [46, 60, 42, .9]],
  c: [[-2, 72, 58, 1.2], [95, 66, 96, 2.2, 2], [60, 12, 30, .5], [97, 14, 40, 1]],
};
export const Cubes = ({ set = 'a', className = '' }: { set?: 'a' | 'b' | 'c' | 'd'; className?: string }) => <div aria-hidden="true" className={`cubes ${className}`}>{SETS[set].map(([x, y, s, v, soft], i) => <div key={i} data-cube={v} className="cube" style={{ left: `${x}%`, top: `${y}%`, '--s': `${s}px`, filter: soft ? `blur(${soft}px)` : undefined, rotate: `${i * 37}deg` } as React.CSSProperties}><b style={{ animationDuration: `${17 + i * 6}s`, animationDelay: `${-i * 5}s` }}><i /><i /><i /><i /><i /><i /></b></div>)}</div>;
