import { redirect } from 'next/navigation';
import { currentAdmin } from '@/lib/auth';
import { LoginForm } from '../forms';
export default async function Login() { if (await currentAdmin()) redirect('/admin'); return <LoginForm />; }
