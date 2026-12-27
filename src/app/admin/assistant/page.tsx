import { CallPanel } from '@/components/call/CallPanel';
import { requireAdmin } from '@/lib/auth';
import { OWNER_HELLO } from '@/lib/call/owner';
import { officeTurn } from './action';

export default async function Assistant() {
  await requireAdmin();
  return <><div className="row"><h1>Assistant</h1></div><p className="soft" style={{ margin: '0 0 20px' }}>Ask about your enquiries, calls and visits. Your data stays on this server and is not sent to an outside AI.</p><div className="call-dark"><CallPanel hello={OWNER_HELLO} turn={officeTurn} privacy={false} asks={{ en: ['Report', 'New enquiries', 'Read the latest', 'Mark it as contacted', 'My calls', 'Visits'], hi: ['Report', 'Nayi enquiry', 'Padho', 'Contacted mark karo', 'Meri calls', 'Visits'] }} /></div></>;
}
