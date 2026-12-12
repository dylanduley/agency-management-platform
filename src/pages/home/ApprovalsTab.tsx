import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Avatar, Button, Card, CardHeader, StatusBadge } from '../../components/ui';
import { agentName, agents, clientName, policies } from '../../data/mock';
import { formatDate, money } from '../../lib/format';

type Decision = 'Approved' | 'Declined';

export default function ApprovalsTab() {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  const queue = policies
    .filter((p) => p.status === 'Pending' || p.status === 'Underwriting')
    .sort((a, b) => b.issued.getTime() - a.issued.getTime())
    .slice(0, 10);

  const decide = (id: string, d: Decision) => setDecisions((prev) => ({ ...prev, [id]: d }));
  const remaining = queue.filter((p) => !decisions[p.id]).length;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader
          title="Underwriting queue"
          subtitle={`${remaining} awaiting a decision · decisions reset when you refresh`}
        />
        <ul className="divide-y divide-slate-100">
          {queue.map((p) => {
            const decision = decisions[p.id];
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">
                    <Link to={`/clients/${p.clientId}`} className="hover:text-brand-700 hover:underline">
                      {clientName(p.clientId)}
                    </Link>
                    <span className="ml-2 font-normal text-slate-400">{p.id}</span>
                  </p>
                  <p className="text-sm text-slate-500">
                    {p.type} · {money(p.faceAmount)} · submitted {formatDate(p.issued)} by {agentName(p.agentId)}
                  </p>
                </div>
                {decision ? (
                  <StatusBadge value={decision} />
                ) : (
                  <div className="flex items-center gap-2">
                    <StatusBadge value={p.status} />
                    <Button variant="secondary" onClick={() => decide(p.id, 'Declined')} aria-label={`Decline ${p.id}`}>
                      <X size={15} /> Decline
                    </Button>
                    <Button onClick={() => decide(p.id, 'Approved')} aria-label={`Approve ${p.id}`}>
                      <Check size={15} /> Approve
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <CardHeader title="Team" subtitle={`${agents.length} agents`} action={<Link to="/agents" className="text-sm font-medium text-brand-700 hover:underline">View all</Link>} />
        <ul className="divide-y divide-slate-100">
          {agents.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-5 py-3">
              <Avatar name={a.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{a.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {a.title} · {a.region}
                </p>
              </div>
              <StatusBadge value={a.status} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
