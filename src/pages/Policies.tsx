import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Card, EmptyState, PageHeader, Pagination, SearchField, Select, StatusBadge, td, th, TableScroll } from '../components/ui';
import { agentName, clientName, policies, POLICY_STATUSES, POLICY_TYPES } from '../data/mock';
import { formatDate, money, moneyCompact, number } from '../lib/format';

const PAGE_SIZE = 15;

export default function Policies() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? 'All';
  const status = params.get('status') ?? 'All';
  const [page, setPage] = useState(0);

  useEffect(() => setPage(0), [q, type, status]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return policies
      .filter(
        (p) =>
          (type === 'All' || p.type === type) &&
          (status === 'All' || p.status === status) &&
          (!needle || p.id.toLowerCase().includes(needle) || clientName(p.clientId).toLowerCase().includes(needle)),
      )
      .sort((a, b) => b.issued.getTime() - a.issued.getTime());
  }, [q, type, status]);

  const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalFace = rows.reduce((s, p) => s + p.faceAmount, 0);
  const totalPremium = rows.reduce((s, p) => s + p.annualPremium, 0);

  return (
    <>
      <PageHeader
        title="Book of Business"
        description={
          <>
            {number(rows.length)} policies · {moneyCompact(totalFace)} face amount · {moneyCompact(totalPremium)} annual
            premium
          </>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <SearchField
            value={q}
            onChange={(v) => update('q', v)}
            placeholder="Search by policy # or client name"
            className="w-full flex-1 sm:w-auto sm:min-w-64"
          />
          <Select label="Type" value={type} onChange={(v) => update('type', v)} options={['All', ...POLICY_TYPES]} />
          <Select label="Status" value={status} onChange={(v) => update('status', v)} options={['All', ...POLICY_STATUSES]} />
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No policies match these filters" />
        ) : (
          <TableScroll>
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Policy #</th>
                  <th className={th}>Client</th>
                  <th className={th}>Type</th>
                  <th className={`${th} text-right`}>Face amount</th>
                  <th className={`${th} text-right`}>Annual premium</th>
                  <th className={th}>Status</th>
                  <th className={th}>Issued</th>
                  <th className={th}>Renewal</th>
                  <th className={th}>Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className={`${td} font-medium text-ink`}>{p.id}</td>
                    <td className={td}>
                      <Link to={`/clients/${p.clientId}`} className="hover:text-brand-700 hover:underline">
                        {clientName(p.clientId)}
                      </Link>
                    </td>
                    <td className={td}>{p.type}</td>
                    <td className={`${td} text-right`}>{money(p.faceAmount)}</td>
                    <td className={`${td} text-right`}>{money(p.annualPremium)}</td>
                    <td className={td}>
                      <StatusBadge value={p.status} />
                    </td>
                    <td className={td}>{formatDate(p.issued)}</td>
                    <td className={td}>{formatDate(p.renewal)}</td>
                    <td className={td}>{agentName(p.agentId)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
      </Card>
    </>
  );
}
