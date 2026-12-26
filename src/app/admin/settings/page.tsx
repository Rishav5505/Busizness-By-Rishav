import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { SettingsForm } from '../forms';

export default async function SettingsPage() {
  await requireAdmin();
  return <><h1 style={{ marginBottom: 22 }}>Settings</h1><SettingsForm s={await getSettings()} /></>;
}
