/** Looks that can be chosen in /admin/settings. The matching rules are in globals.css. */
export const TYPEFACES = [['mixed', 'Mixed'], ['clean', 'Clean'], ['modern', 'Modern'], ['classic', 'Classic'], ['bold', 'Bold'], ['wide', 'Wide']] as const;
/** Colours of the light: button colour for people, then the two colours of the glowing blocks */
export const LIGHTS = [['blue', 'Blue', '#2f5cff', '#1f4dff', '#6a35ff'], ['green', 'Green', '#0b7a57', '#00a263', '#00b7c4'], ['pink', 'Pink', '#c42372', '#ff1f78', '#8a2bff'], ['orange', 'Orange', '#b8480c', '#ff5a00', '#ffae1a']] as const;
/** More colours, used only for parts of a page */
const MORE = [['violet', 'Violet', '#6a3df0', '#6431ff', '#ff3fa4'], ['sea', 'Sea', '#0a6c9e', '#0087ff', '#00d9c0']] as const;
export type Light = (typeof LIGHTS)[number][0]; export type Tone = Light | (typeof MORE)[number][0];
/** The colours of the nearest part of the page that has its own light */
export const lightHome = (el: Element) => (el.closest('[data-light]') ?? document.documentElement) as HTMLElement;
export const lightOf = (home: HTMLElement): readonly string[] => [...LIGHTS, ...MORE].find(l => l[0] === home.dataset.light) ?? LIGHTS[0];

const EVENT = 'site-light';
export const currentLight = () => LIGHTS.find(l => l[0] === document.documentElement.dataset.light) ?? LIGHTS[0];
export function setLight(id: Light) { document.documentElement.dataset.light = id; try { localStorage.setItem('light', id); } catch { /* private window */ } dispatchEvent(new Event(EVENT)); }
export function onLight(f: () => void) { addEventListener(EVENT, f); return () => removeEventListener(EVENT, f); }
/** Runs before the first paint, so a returning visitor never sees the colour jump. A visitor whose phone asks for less movement can still switch it on for this website, and then every part of the page is told so here. */
export const START = "document.documentElement.classList.add('js');try{var l=localStorage.getItem('light');if(/^(blue|green|pink|orange)$/.test(l))document.documentElement.dataset.light=l;if(localStorage.getItem('motion')==='on'&&matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('moves');var m=window.matchMedia.bind(window);window.matchMedia=function(q){return m(/prefers-reduced-motion/.test(q)?'not all':q)}}}catch(e){}";
