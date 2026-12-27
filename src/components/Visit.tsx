'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Tells the server which page was opened, and nothing else. The server only adds one to a number. */
export function Visit() {
  const path = usePathname();
  useEffect(() => { if (/^\/(room|quote|newsletter)\b/.test(path)) return; const t = setTimeout(() => navigator.sendBeacon?.('/api/view', path), 1500); return () => clearTimeout(t); }, [path]);
  return null;
}
