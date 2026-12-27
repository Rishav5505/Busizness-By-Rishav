import { Scene } from '@/components/three/Scene';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Mix } from '@/components/Mix';
export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return <main className="wrap relative grid min-h-svh content-center py-24"><Scene shape="ask" className="h-[60vw] max-h-[420px] lg:absolute! lg:inset-y-0 lg:right-0 lg:h-auto lg:max-h-none lg:w-1/2" /><h1 className="h-page max-w-[10ch]"><Mix>This page is not here</Mix></h1><p className="lead mt-6">It may have moved, or the address has a typing mistake.</p><div className="mt-9 flex flex-wrap gap-3"><Button asChild><Link href="/">Go to the home page</Link></Button><Button asChild variant="line"><Link href="/work">See our work</Link></Button></div></main>;
}
