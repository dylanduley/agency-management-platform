import { useSearchParams } from 'react-router';
import { PageHeader, Tabs } from '../components/ui';
import { useAuth } from '../lib/auth';
import AdminTab from './home/AdminTab';
import DashboardTab from './home/DashboardTab';
import SecurityTab from './home/SecurityTab';

type TabId = 'overview' | 'approvals' | 'activity';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'activity', label: 'Activity Log' },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'overview';

  const setTab = (id: TabId) => setParams(id === 'overview' ? {} : { tab: id }, { replace: true });

  return (
    <>
      <PageHeader title="Home" description={`${greeting()}, ${user?.name.split(' ')[0] ?? 'there'}.`} />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'overview' && <DashboardTab />}
        {tab === 'approvals' && <AdminTab />}
        {tab === 'activity' && <SecurityTab />}
      </div>
    </>
  );
}
