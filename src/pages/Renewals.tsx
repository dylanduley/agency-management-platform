import { BellRing, CalendarClock, PhoneCall, Wallet } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button, Card, EmptyState, PageHeader, Stat, StatusBadge, Tabs } from '../components/ui';
import { agentName, clientName, policies, type Policy } from '../data/mock';
import { cn } from '../lib/cn';
import { hash } from '../lib/hash';
import { money, moneyCompact, number } from '../lib/format';

type Outreach = 'Not contacted' | 'Contacted' | 'Reviewed';
type Window = '30' | '60' | '90';

const DAY = 24 * 3600 * 1000;
const NEXT: Record<Outreach, Outreach> = { 'Not contacted': 'Contacted', Contacted: 'Reviewed', Reviewed: 'Reviewed' };
const ACTION: Record<Outreach, string> = { 'Not contacted': 'Mark contacted', Contacted: 'Mark reviewed', Reviewed: 'Done' };

const daysUntil = (d: Date) => Math.ceil((d.getTime() - Date.now()) / DAY);

const upcoming = policies
  .filter((p) => p.status === 'Active' && daysUntil(p.renewal) >= 0 && daysUntil(p.renewal) <= 90)
  .sort((a, b) => a.renewal.getTime() - b.renewal.getTime());

function initialOutreach(p: Policy): Outreach {
  const d = daysUntil(p.renewal);
  const h = hash(`${p.id}:renewal`) % 10;
  if (d <= 30) return h < 3 ? 'Reviewed' : h < 7 ? 'Contacted' : 'Not contacted';
  if (d <= 60) return h < 1 ? 'Reviewed' : h < 4 ? 'Contacted' : 'Not contacted';
  return h < 2 ? 'Contacted' : 'Not contacted';
}

const within = (days: number) => upcoming.filter((p) => daysUntil(p.renewal) <= days);

export default function Renewals() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('window');
  const windowDays: Window = raw === '60' || raw === '90' ? raw : '30';
  const [outreach, setOutreach] = useState<Record<string, Outreach>>(() =>
    Object.fromEntries(upcoming.map((p) => [p.id, initialOutreach(p)])),
  );

  const tabs: { id: Window; label: string; count: number }[] = [
    { id: '30', label: 'Next 30 days', count: within(30).length },
    { id: '60', label: 'Next 60 days', count: within(60).length },
    { id: '90', label: 'Next 90 days', count: within(90).length },
  ];

  const rows = useMemo(() => within(Number(windowDays)), [windowDays]);
  const premium = rows.reduce((s, p) => s + p.annualPremium, 0);
  const worked = rows.filter((p) => outreach[p.id] !== 'Not contacted').length;
  const needsAttention = upcoming.filter((p) => daysUntil(p.renewal) <= 14 && outreach[p.id] === 'Not contacted').length;

  const groups = useMemo(() => {
    const map = new Map<string, Policy[]>();
    for (const p of rows) {
      const key = p.renewal.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return [...map.entries()];
  }, [rows]);

  return (
    <>
      <PageHeader title="Renewals" description="Active policies coming up on their anniversary" />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Renewing" value={number(rows.length)} icon={CalendarClock} hint={`Next ${windowDays} days`} />
        <Stat label="Premium up for renewal" value={moneyCompact(premium)} icon={Wallet} hint="Annualized" />
        <Stat
          label="Outreach done"
          value={rows.length ? `${Math.round((worked / rows.length) * 100)}%` : '—'}
          icon={PhoneCall}
          hint={`${worked} of ${rows.length} contacted or reviewed`}
        />
        <Stat label="Needs attention" value={number(needsAttention)} icon={BellRing} hint="Within 14 days, not contacted" />
      </div>

      <Tabs tabs={tabs} value={windowDays} onChange={(id) => setParams(id === '30' ? {} : { window: id }, { replace: true })} />

      <div className="mt-5 space-y-6">
        {groups.length === 0 && (
          <Card>
            <EmptyState title="No renewals in this window" description="Try a longer time range." />
          </Card>
        )}
        {groups.map(([month, list]) => (
          <section key={month}>
            <h2 className="mb-2 text-sm font-semibold text-slate-500">
              {month} <span className="font-normal">· {list.length}</span>
            </h2>
            <Card>
              <ul className="divide-y divide-slate-100">
                {list.map((p) => {
                  const days = daysUntil(p.renewal);
                  const status = outreach[p.id];
                  const urgent = days <= 14 && status === 'Not contacted';
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-5">
                      <div
                        className={cn(
                          'grid w-12 shrink-0 place-items-center rounded-lg py-1 text-center',
                          urgent ? 'bg-rose-50 text-rose-700' : 'bg-brand-50 text-brand-800',
                        )}
                      >
                        <span className="text-[10px] font-semibold uppercase">
                          {p.renewal.toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-lg font-semibold leading-tight">{p.renewal.getDate()}</span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/clients/${p.clientId}`}
                          className="text-sm font-medium text-ink hover:text-brand-700 hover:underline"
                        >
                          {clientName(p.clientId)}
                        </Link>
                        <p className="truncate text-xs text-slate-500">
                          {p.id} · {p.type} · {agentName(p.agentId)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-medium text-ink">{money(p.annualPremium)}</p>
                        <p className={cn('text-xs', urgent ? 'font-medium text-rose-600' : 'text-slate-500')}>
                          {days === 0 ? 'Today' : `in ${days} day${days === 1 ? '' : 's'}`}
                        </p>
                      </div>

                      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                        <StatusBadge value={status} />
                        <Button
                          variant="secondary"
                          disabled={status === 'Reviewed'}
                          onClick={() => setOutreach((o) => ({ ...o, [p.id]: NEXT[status] }))}
                          className="w-32"
                        >
                          {ACTION[status]}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>
        ))}
      </div>
    </>
  );
}
