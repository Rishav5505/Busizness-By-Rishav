'use client';
import { Button } from '@/components/ui/button';
import { Mix } from '@/components/Mix';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="wrap grid min-h-svh content-center py-24"><h1 className="h-page max-w-[10ch]"><Mix>Something stopped working</Mix></h1><p className="lead mt-6">The page could not load. Try once more, and come back a little later if it happens again.</p><div className="mt-9"><Button onClick={reset}>Try again</Button></div></main>;
}
