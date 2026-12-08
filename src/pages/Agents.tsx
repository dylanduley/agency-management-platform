import { Mail, MapPin, Phone } from 'lucide-react';
import { Avatar, Badge, Card, PageHeader, StatusBadge } from '../components/ui';
import { agents, clients, policies } from '../data/mock';
import { formatDate, moneyCompact, number } from '../lib/format';

export default function Agents() {
  const rows = agents
    .map((a) => {
      const own = policies.filter((p) => p.agentId === a.id);
      const active = own.filter((p) => p.status === 'Active');
      return {
        agent: a,
        clients: clients.filter((c) => c.agentId === a.id).length,
        activePolicies: active.length,
        premium: active.reduce((s, p) => s + p.annualPremium, 0),
        pending: own.filter((p) => p.status === 'Pending' || p.status === 'Underwriting').length,
      };
    })
    .sort((x, y) => y.premium - x.premium);

  return (
    <>
      <PageHeader title="Team" description="Agents ranked by annualized premium in force" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ agent, clients: clientCount, activePolicies, premium, pending }, i) => (
          <Card key={agent.id} className="flex flex-col p-5">
            <div className="flex items-start gap-3">
              <Avatar name={agent.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{agent.name}</p>
                <p className="text-sm text-slate-500">{agent.title}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs font-semibold text-slate-400">#{i + 1}</span>
                <StatusBadge value={agent.status} />
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-sm text-slate-600">
              <p className="flex items-center gap-2 truncate">
                <Mail size={14} className="shrink-0 text-slate-400" /> {agent.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-slate-400" /> {agent.phone}
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={14} className="text-slate-400" /> {agent.region} · joined {formatDate(agent.joined)}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {agent.licenseStates.map((s) => (
                <Badge key={s}>{s}</Badge>
              ))}
            </div>

            <div className="mt-auto grid grid-cols-4 gap-2 border-t border-slate-100 pt-4 text-center">
              <div>
                <p className="text-lg font-semibold text-ink">{number(clientCount)}</p>
                <p className="text-xs text-slate-500">Clients</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-ink">{number(activePolicies)}</p>
                <p className="text-xs text-slate-500">In force</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-ink">{number(pending)}</p>
                <p className="text-xs text-slate-500">Pending</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-ink">{moneyCompact(premium)}</p>
                <p className="text-xs text-slate-500">Premium</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
