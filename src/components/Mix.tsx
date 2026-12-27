/**
 * Headings mix two typefaces. Put *stars* around the words that should use the second one.
 * Without stars, the last word of a heading with two or more words gets it.
 */
export function split(text: string) {
  let on = false; const auto = !text.includes('*'), list = text.split(' ');
  return list.map((w, i) => { if (w.startsWith('*')) on = true; const alt = on || (auto && list.length > 1 && i === list.length - 1); if (w.replace(/[.,?!]$/, '').endsWith('*')) on = false; return { word: w.replaceAll('*', ''), alt }; });
}
export const Mix = ({ children }: { children: string }) => <>{split(children).map(({ word, alt }, i) => <span key={i} className={alt ? 'alt' : undefined}>{i ? ' ' : ''}{word}</span>)}</>;

const HEIGHTS = [.3, .62, .18, .84, .5, 1, .7, .34, .9, .44, .74, .24, .58, .4];
/** The edge between two sections: columns of blocks that grow while you scroll. The colour is the text colour. */
export const Steps = ({ className = '' }: { className?: string }) => <div aria-hidden="true" data-steps className={`steps ${className}`}>{HEIGHTS.map((h, i) => <i key={i} style={{ height: `${h * 100}%` }} />)}</div>;
