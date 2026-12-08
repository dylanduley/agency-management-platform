import { ArrowLeft, Cake, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { Avatar, Button, Card, CardHeader, EmptyState, Stat, StatusBadge, td, th, TableScroll } from '../components/ui';
import { agentName, clientById, policiesByClient, tickets } from '../data/mock';
import { useAuth } from '../lib/auth';
import { ageFrom, formatDate, formatDateTime, money, moneyCompact, timeAgo } from '../lib/format';

interface Note {
  author: string;
  at: Date;
  text: string;
}

function Detail({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-600">
      <span className="text-slate-400">{icon}</span>
      {children}
    </div>
  );
}

export default function ClientDetail() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const client = clientById.get(id);

  const [notes, setNotes] = useState<Note[]>(() =>
    client
      ? [
          {
            author: agentName(client.agentId),
            at: client.since,
            text: 'Initial needs analysis completed. Primary goal is income replacement for the family over the next 15–20 years.',
          },
        ]
      : [],
  );
  const [draft, setDraft] = useState('');

  if (!client) {
    return (
      <Card>
        <EmptyState title="Client not found" description={`No client with ID ${id}.`} />
        <div className="pb-8 text-center">
          <Link to="/clients" className="text-sm font-medium text-brand-700 hover:underline">
            Back to clients
          </Link>
        </div>
      </Card>
    );
  }

  const name = `${client.firstName} ${client.lastName}`;
  const clientPolicies = policiesByClient.get(client.id) ?? [];
  const active = clientPolicies.filter((p) => p.status === 'Active');
  const clientTickets = tickets.filter((t) => t.clientId === client.id);

  const addNote = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setNotes((n) => [{ author: user?.name ?? 'You', at: new Date(), text }, ...n]);
    setDraft('');
  };

  return (
    <div className="space-y-6">
      <Link to="/clients" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-ink">
        <ArrowLeft size={16} /> All clients
      </Link>

      <Card className="p-6">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar name={name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold text-ink">{name}</h1>
              <StatusBadge value={client.status} />
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              {client.id} · client since {formatDate(client.since)}
            </p>
            <div className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              <Detail icon={<Mail size={16} />}>{client.email}</Detail>
              <Detail icon={<Phone size={16} />}>{client.phone}</Detail>
              <Detail icon={<MapPin size={16} />}>
                {client.city}, {client.state}
              </Detail>
              <Detail icon={<Cake size={16} />}>
                {formatDate(client.dob)} (age {ageFrom(client.dob)})
              </Detail>
              <Detail icon={<UserRound size={16} />}>Agent: {agentName(client.agentId)}</Detail>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Policies" value={clientPolicies.length} hint={`${active.length} active`} />
        <Stat label="Coverage in force" value={moneyCompact(active.reduce((s, p) => s + p.faceAmount, 0))} />
        <Stat label="Annual premium" value={money(active.reduce((s, p) => s + p.annualPremium, 0))} />
      </div>

      <Card>
        <CardHeader title="Policies" />
        {clientPolicies.length === 0 ? (
          <EmptyState title="No policies yet" description="This prospect hasn't applied for coverage." />
        ) : (
          <TableScroll>
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Policy #</th>
                  <th className={th}>Type</th>
                  <th className={`${th} text-right`}>Face amount</th>
                  <th className={`${th} text-right`}>Annual premium</th>
                  <th className={th}>Beneficiary</th>
                  <th className={th}>Status</th>
                  <th className={th}>Issued</th>
                  <th className={th}>Renewal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientPolicies.map((p) => (
                  <tr key={p.id}>
                    <td className={`${td} font-medium text-ink`}>{p.id}</td>
                    <td className={td}>{p.type}</td>
                    <td className={`${td} text-right`}>{money(p.faceAmount)}</td>
                    <td className={`${td} text-right`}>{money(p.annualPremium)}</td>
                    <td className={td}>{p.beneficiary}</td>
                    <td className={td}>
                      <StatusBadge value={p.status} />
                    </td>
                    <td className={td}>{formatDate(p.issued)}</td>
                    <td className={td}>{formatDate(p.renewal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Service tickets" subtitle={`${clientTickets.length} total`} />
          {clientTickets.length === 0 ? (
            <EmptyState title="No tickets" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {clientTickets.map((t) => (
                <li key={t.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{t.subject}</p>
                    <p className="text-xs text-slate-500">
                      {t.id} · {t.category} · opened {timeAgo(t.created)}
                    </p>
                  </div>
                  <StatusBadge value={t.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Notes" subtitle="Notes are kept for this session only" />
          <form onSubmit={addNote} className="flex gap-2 border-b border-slate-100 p-4">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              placeholder="Add a note about this client…"
              className="min-h-10 flex-1 resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
            <Button type="submit" disabled={!draft.trim()} className="self-start">
              Add
            </Button>
          </form>
          <ul className="divide-y divide-slate-100">
            {notes.map((n, i) => (
              <li key={i} className="px-5 py-3">
                <p className="text-sm text-slate-700">{n.text}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {n.author} · {formatDateTime(n.at)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
