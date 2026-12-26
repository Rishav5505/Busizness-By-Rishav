import type { Project } from '@/db/schema';

/* Plain img tags: images come from /public or from the database, already sized for the web */
export function Shots({ p, eager }: { p: Pick<Project, 'title' | 'image' | 'phoneImage'>; eager?: boolean }) {
  if (!p.image) return <div className="noimg">{p.title}</div>;
  const load = eager ? 'eager' : 'lazy';
  return <div className="shots"><img className="desk" src={p.image} alt={`${p.title} website on a computer`} width={1920} height={1200} loading={load} />{p.phoneImage && <img className="mob" src={p.phoneImage} alt={`${p.title} website on a phone`} width={585} height={1170} loading={load} />}</div>;
}
