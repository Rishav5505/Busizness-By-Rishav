import type { Metadata } from 'next';
import { PageHead } from '@/components/blocks';
import { SavedList } from '@/components/Saved';
import { getProjects } from '@/lib/data';

export const metadata: Metadata = { title: 'Saved projects', description: 'The projects you liked, side by side.', robots: { index: false } };
export default async function Saved() {
  return (<><PageHead title="Projects you saved" shape="gem" tone="pink" text="Compare them, then send us the list. It tells us more about your taste than a long brief." /><SavedList work={await getProjects()} /></>);
}
