import './admin.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { currentAdmin } from '@/lib/auth';
import { logout } from './actions';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await currentAdmin();
  return <div className="adm">{me && <div className="bar"><div className="wrap"><strong>Admin</strong><Link href="/admin">Enquiries</Link><Link href="/admin/rooms">Clients</Link><Link href="/admin/visits">Visits</Link><Link href="/admin/projects">Projects</Link><Link href="/admin/meetings">Calls</Link><Link href="/admin/assistant">Assistant</Link><Link href="/admin/blog">Blog</Link><Link href="/admin/newsletter">Newsletter</Link><Link href="/admin/settings">Settings</Link><Link href="/" target="_blank">View site</Link><form action={logout}><button>Sign out</button></form></div></div>}<main className="wrap">{children}</main></div>;
}
