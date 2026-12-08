import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Avatar, Card, EmptyState, PageHeader, Pagination, SearchField, Select, StatusBadge, td, th, TableScroll } from '../components/ui';
import { agentName, CLIENT_STATUSES, clients, policiesByClient } from '../data/mock';
import { formatDate, money } from '../lib/format';

const PAGE_SIZE = 15;

export default function Clients() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? 'All';
  const [page, setPage] = useState(0);

  useEffect(() => setPage(0), [q, status]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return clients.filter((c) => {
      if (status !== 'All' && c.status !== status) return false;
      if (!needle) return true;
      return (
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(needle) ||
        c.email.includes(needle) ||
        c.id.toLowerCase().includes(needle) ||
        (policiesByClient.get(c.id) ?? []).some((p) => p.id.toLowerCase().includes(needle))
      );
    });
  }, [q, status]);

  const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <>
      <PageHeader title="Clients" description={`${clients.length} clients across the agency`} />

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <SearchField
            value={q}
            onChange={(v) => update('q', v)}
            placeholder="Search by name, email, client ID or policy #"
            className="w-full flex-1 sm:w-auto sm:min-w-64"
          />
          <Select label="Status" value={status} onChange={(v) => update('status', v)} options={['All', ...CLIENT_STATUSES]} />
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No clients match" description="Try a different name, email or policy number." />
        ) : (
          <TableScroll>
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Client</th>
                  <th className={th}>Location</th>
                  <th className={th}>Agent</th>
                  <th className={`${th} text-right`}>Policies</th>
                  <th className={`${th} text-right`}>Annual premium</th>
                  <th className={th}>Status</th>
                  <th className={th}>Client since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((c) => {
                  const list = policiesByClient.get(c.id) ?? [];
                  const premium = list.filter((p) => p.status === 'Active').reduce((s, p) => s + p.annualPremium, 0);
                  const name = `${c.firstName} ${c.lastName}`;
                  return (
                    <tr key={c.id} onClick={() => navigate(`/clients/${c.id}`)} className="cursor-pointer hover:bg-slate-50">
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <Avatar name={name} size="sm" />
                          <div>
                            <Link
                              to={`/clients/${c.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="font-medium text-ink hover:text-brand-700 hover:underline"
                            >
                              {name}
                            </Link>
                            <p className="text-xs text-slate-500">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className={td}>
                        {c.city}, {c.state}
                      </td>
                      <td className={td}>{agentName(c.agentId)}</td>
                      <td className={`${td} text-right`}>{list.length}</td>
                      <td className={`${td} text-right`}>{premium ? money(premium) : '—'}</td>
                      <td className={td}>
                        <StatusBadge value={c.status} />
                      </td>
                      <td className={td}>{formatDate(c.since)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
      </Card>
    </>
  );
}
