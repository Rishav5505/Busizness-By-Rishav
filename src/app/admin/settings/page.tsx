import { requireAdmin } from '@/lib/auth';
import { getPlans, getSettings } from '@/lib/data';
import { PlanForm, SettingsForm } from '../forms';

export default async function SettingsPage() {
  await requireAdmin();
  const [s, plans] = await Promise.all([getSettings(), getPlans()]);
  return <><h1 style={{ marginBottom: 22 }}>Prices and contact</h1><SettingsForm s={s} /><h2 style={{ margin: '34px 0 16px' }}>Plans</h2><div className="grid2">{plans.map(p => <PlanForm key={p.id} p={p} />)}</div></>;
}
