/** Looks that can be chosen in /admin/settings. The matching rules are in globals.css. */
export const TYPEFACES = [['mixed', 'Mixed'], ['clean', 'Clean'], ['modern', 'Modern'], ['classic', 'Classic'], ['bold', 'Bold'], ['wide', 'Wide']] as const;
/** Colours of the light: button colour for people, then the two colours of the glowing blocks */
export const LIGHTS = [['blue', 'Blue', '#2f5cff', '#1f4dff', '#6a35ff'], ['green', 'Green', '#0b7a57', '#00a263', '#00b7c4'], ['pink', 'Pink', '#c42372', '#ff1f78', '#8a2bff'], ['orange', 'Orange', '#b8480c', '#ff5a00', '#ffae1a']] as const;
export type Light = (typeof LIGHTS)[number][0];

const EVENT = 'site-light';
export const currentLight = () => LIGHTS.find(l => l[0] === document.documentElement.dataset.light) ?? LIGHTS[0];
export function setLight(id: Light) { document.documentElement.dataset.light = id; try { localStorage.setItem('light', id); } catch { /* private window */ } dispatchEvent(new Event(EVENT)); }
export function onLight(f: () => void) { addEventListener(EVENT, f); return () => removeEventListener(EVENT, f); }
/** Runs before the first paint, so a returning visitor never sees the colour jump */
export const START = "document.documentElement.classList.add('js');try{var l=localStorage.getItem('light');if(/^(blue|green|pink|orange)$/.test(l))document.documentElement.dataset.light=l}catch(e){}";
