import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Card, EmptyState, PageHeader, Select, StatusBadge, Tabs, td, th, TableScroll } from '../components/ui';
import { agentName, clientName, TICKET_PRIORITIES, TICKET_STATUSES, tickets, type TicketStatus } from '../data/mock';
import { timeAgo } from '../lib/format';

type Filter = 'All' | TicketStatus;

export default function Tickets() {
  const [status, setStatus] = useState<Filter>('All');
  const [priority, setPriority] = useState('All');

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'All', label: 'All', count: tickets.length },
    ...TICKET_STATUSES.map((s) => ({ id: s, label: s, count: tickets.filter((t) => t.status === s).length })),
  ];

  const rows = useMemo(
    () =>
      tickets.filter(
        (t) => (status === 'All' || t.status === status) && (priority === 'All' || t.priority === priority),
      ),
    [status, priority],
  );

  return (
    <>
      <PageHeader title="Service Desk" description="Policy service requests from clients" />
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-3">
          <Tabs tabs={tabs} value={status} onChange={setStatus} />
          <div className="pb-2">
            <Select label="Priority" value={priority} onChange={setPriority} options={['All', ...TICKET_PRIORITIES]} />
          </div>
        </div>
        {rows.length === 0 ? (
          <EmptyState title="No tickets here" description="Nice — nothing in this queue." />
        ) : (
          <TableScroll>
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Ticket</th>
                  <th className={th}>Subject</th>
                  <th className={th}>Client</th>
                  <th className={th}>Priority</th>
                  <th className={th}>Status</th>
                  <th className={th}>Assignee</th>
                  <th className={th}>Opened</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className={`${td} font-medium text-ink`}>{t.id}</td>
                    <td className={td}>
                      <p className="font-medium text-ink">{t.subject}</p>
                      <p className="text-xs text-slate-500">{t.category}</p>
                    </td>
                    <td className={td}>
                      <Link to={`/clients/${t.clientId}`} className="hover:text-brand-700 hover:underline">
                        {clientName(t.clientId)}
                      </Link>
                    </td>
                    <td className={td}>
                      <StatusBadge value={t.priority} />
                    </td>
                    <td className={td}>
                      <StatusBadge value={t.status} />
                    </td>
                    <td className={td}>{agentName(t.assigneeId)}</td>
                    <td className={td}>{timeAgo(t.created)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
      </Card>
    </>
  );
}
