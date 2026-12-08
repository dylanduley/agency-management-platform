import { Clock, FileWarning, HandCoins, Hourglass } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import {
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  Stat,
  StatusBadge,
  TableScroll,
  Tabs,
  td,
  th,
} from '../components/ui';
import { CLAIM_STATUSES, claims, claimSummary, type Claim, type ClaimStatus } from '../data/claims';
import { agentName, clientName } from '../data/mock';
import { cn } from '../lib/cn';
import { formatDate, money, moneyCompact, number } from '../lib/format';

type Filter = 'All' | ClaimStatus;

function ClaimDetail({ claim }: { claim: Claim }) {
  const { policy } = claim;
  const denied = claim.status === 'Denied';
  const path: ClaimStatus[] = denied ? ['Reported', 'In review', 'Denied'] : ['Reported', 'In review', 'Approved', 'Paid'];

  return (
    <Card>
      <CardHeader title={claim.id} subtitle={`${claim.type} · filed ${formatDate(claim.filed)}`} action={<StatusBadge value={claim.status} />} />
      <div className="space-y-5 p-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Client</dt>
            <dd>
              <Link to={`/clients/${policy.clientId}`} className="font-medium text-ink hover:text-brand-700 hover:underline">
                {clientName(policy.clientId)}
              </Link>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Claim amount</dt>
            <dd className="font-medium text-ink">{money(claim.amount)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Policy</dt>
            <dd className="text-slate-700">
              {policy.id}
              <span className="block text-xs text-slate-500">{policy.type}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Beneficiary</dt>
            <dd className="text-slate-700">{policy.beneficiary}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Agent</dt>
            <dd className="text-slate-700">{agentName(policy.agentId)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Face amount</dt>
            <dd className="text-slate-700">{money(policy.faceAmount)}</dd>
          </div>
        </dl>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Progress</p>
          <ol className="space-y-0">
            {path.map((label, i) => {
              const step = claim.steps.find((s) => s.label === label);
              const reached = Boolean(step);
              const isLast = i === path.length - 1;
              return (
                <li key={label} className="relative flex gap-3 pb-4 last:pb-0">
                  {!isLast && (
                    <span
                      aria-hidden
                      className={cn(
                        'absolute left-[7px] top-4 h-full w-0.5',
                        claim.steps.some((s) => s.label === path[i + 1]) ? 'bg-brand-400' : 'bg-slate-200',
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      'relative mt-0.5 h-4 w-4 shrink-0 rounded-full border-2',
                      reached
                        ? label === 'Denied'
                          ? 'border-rose-500 bg-rose-500'
                          : 'border-brand-600 bg-brand-600'
                        : 'border-slate-300 bg-white',
                    )}
                  />
                  <div className="min-w-0">
                    <p className={cn('text-sm', reached ? 'font-medium text-ink' : 'text-slate-400')}>{label}</p>
                    <p className="text-xs text-slate-500">{step ? formatDate(step.date) : 'Pending'}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Card>
  );
}

export default function Claims() {
  const [filter, setFilter] = useState<Filter>('All');
  const [selectedId, setSelectedId] = useState(claims[0]?.id);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'All', label: 'All', count: claims.length },
    ...CLAIM_STATUSES.map((s) => ({ id: s, label: s, count: claims.filter((c) => c.status === s).length })),
  ];
  const rows = filter === 'All' ? claims : claims.filter((c) => c.status === filter);
  const selected = rows.find((c) => c.id === selectedId) ?? rows[0];

  return (
    <>
      <PageHeader title="Claims" description="Claims filed against policies written by the agency" />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Open claims" value={number(claimSummary.open)} icon={FileWarning} hint="Reported or in review" />
        <Stat label="Amount in review" value={moneyCompact(claimSummary.inReview)} icon={Hourglass} />
        <Stat label="Paid out" value={moneyCompact(claimSummary.paidAmount)} icon={HandCoins} hint="Last 120 days" />
        <Stat label="Avg. days to pay" value={claimSummary.avgDaysToPay || '—'} icon={Clock} hint="From filing to payment" />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="px-5 pt-3">
            <Tabs tabs={tabs} value={filter} onChange={setFilter} />
          </div>
          {rows.length === 0 ? (
            <EmptyState title="No claims with this status" />
          ) : (
            <TableScroll>
              <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className={th}>Claim</th>
                    <th className={th}>Client</th>
                    <th className={th}>Type</th>
                    <th className={`${th} text-right`}>Amount</th>
                    <th className={th}>Filed</th>
                    <th className={th}>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((c) => {
                    const active = c.id === selected?.id;
                    return (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedId(c.id)}
                        aria-selected={active}
                        className={cn('cursor-pointer', active ? 'bg-brand-50/70' : 'hover:bg-slate-50')}
                      >
                        <td className={`${td} font-medium text-ink`}>
                          <button type="button" onClick={() => setSelectedId(c.id)} className="hover:text-brand-700 hover:underline">
                            {c.id}
                          </button>
                        </td>
                        <td className={td}>{clientName(c.policy.clientId)}</td>
                        <td className={td}>{c.type}</td>
                        <td className={`${td} text-right`}>{money(c.amount)}</td>
                        <td className={td}>{formatDate(c.filed)}</td>
                        <td className={td}>
                          <StatusBadge value={c.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableScroll>
          )}
        </Card>

        <div className="xl:sticky xl:top-0">{selected && <ClaimDetail claim={selected} />}</div>
      </div>
    </>
  );
}
