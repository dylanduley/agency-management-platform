import { Banknote, FileText, Percent, TrendingUp, Undo2, Wallet } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge, Card, CardHeader, PageHeader, Stat, StatusBadge, TableScroll, Tabs, td, th } from '../components/ui';
import {
  carrierStats,
  commissionSummary,
  productionSummary,
  productMix,
  regionProduction,
  statements,
} from '../data/business';
import { monthly } from '../data/mock';
import { formatDate, money, moneyCompact, number } from '../lib/format';

type TabId = 'production' | 'carriers' | 'commissions';

const TABS: { id: TabId; label: string }[] = [
  { id: 'production', label: 'Production' },
  { id: 'carriers', label: 'Carriers' },
  { id: 'commissions', label: 'Commissions' },
];

const BRAND = '#4d39ca';
const axisTick = { fill: '#64748b', fontSize: 12 };
const tooltipStyle = { borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 };
const pct = (n: number) => `${Math.round(n * 100)}%`;

function ShareBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-linear-to-r from-brand-500 to-brand-300" style={{ width: pct(value) }} />
    </div>
  );
}

function ProductionTab() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Premium written" value={moneyCompact(productionSummary.premiumWritten)} icon={Wallet} hint="Last 12 months" />
        <Stat label="New policies" value={number(productionSummary.newPolicies)} icon={FileText} hint="Last 12 months" />
        <Stat label="Avg. annual premium" value={money(productionSummary.avgPremium)} icon={TrendingUp} hint="Active policies" />
        <Stat label="Retention" value={pct(productionSummary.retention)} icon={Percent} hint="Issued policies still active" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="New policies" subtitle="Issued per month, last 12 months" />
          <div className="h-64 px-3 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="newPoliciesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={BRAND} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisTick} />
                <YAxis tickLine={false} axisLine={false} width={32} tick={axisTick} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="newPolicies"
                  name="New policies"
                  stroke={BRAND}
                  strokeWidth={2}
                  fill="url(#newPoliciesFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Product mix" subtitle="Share of premium in force" />
          <ul className="space-y-4 px-5 py-4">
            {productMix.map((p) => (
              <li key={p.type}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-ink">{p.type}</span>
                  <span className="text-slate-500">{pct(p.share)}</span>
                </div>
                <ShareBar value={p.share} />
                <p className="mt-1 text-xs text-slate-500">
                  {number(p.count)} policies · {moneyCompact(p.premium)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="Production by region" subtitle="Active business by agent region" />
        <TableScroll>
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={th}>Region</th>
                <th className={`${th} text-right`}>Agents</th>
                <th className={`${th} text-right`}>Clients</th>
                <th className={`${th} text-right`}>Policies in force</th>
                <th className={`${th} text-right`}>Annual premium</th>
                <th className={`${th} w-48`}>Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {regionProduction.map((r) => (
                <tr key={r.region} className="hover:bg-slate-50">
                  <td className={`${td} font-medium text-ink`}>{r.region}</td>
                  <td className={`${td} text-right`}>{r.agents}</td>
                  <td className={`${td} text-right`}>{r.clients}</td>
                  <td className={`${td} text-right`}>{r.policies}</td>
                  <td className={`${td} text-right`}>{money(r.premium)}</td>
                  <td className={td}>
                    <div className="flex items-center gap-2">
                      <ShareBar value={r.share} />
                      <span className="w-9 text-right text-xs text-slate-500">{pct(r.share)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </Card>
    </div>
  );
}

function CarriersTab() {
  const active = carrierStats.filter((c) => c.carrier.status === 'Active').length;
  return (
    <Card>
      <CardHeader
        title="Carrier appointments"
        subtitle={`${active} active · ${carrierStats.length - active} pending · all carriers are fictional`}
      />
      <TableScroll>
        <table className="w-full">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={th}>Carrier</th>
              <th className={th}>Products</th>
              <th className={`${th} text-right`}>Agents</th>
              <th className={`${th} text-right`}>Policies in force</th>
              <th className={`${th} text-right`}>Annual premium</th>
              <th className={th}>Appointed</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {carrierStats.map(({ carrier, activePolicies, premium, appointedAgents }) => (
              <tr key={carrier.id} className="hover:bg-slate-50">
                <td className={td}>
                  <p className="font-medium text-ink">{carrier.name}</p>
                  <p className="text-xs text-slate-500">Financial strength {carrier.rating}</p>
                </td>
                <td className={td}>
                  <div className="flex flex-wrap gap-1">
                    {carrier.products.map((p) => (
                      <Badge key={p}>{p}</Badge>
                    ))}
                  </div>
                </td>
                <td className={`${td} text-right`}>{appointedAgents || '—'}</td>
                <td className={`${td} text-right`}>{activePolicies || '—'}</td>
                <td className={`${td} text-right`}>{premium ? money(premium) : '—'}</td>
                <td className={td}>{formatDate(carrier.appointed)}</td>
                <td className={td}>
                  <StatusBadge value={carrier.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </Card>
  );
}

function CommissionsTab() {
  const chartData = [...statements].reverse();
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Net commissions" value={moneyCompact(commissionSummary.net)} icon={Banknote} hint="Last 12 months" />
        <Stat label="Avg. per month" value={moneyCompact(commissionSummary.avgMonthly)} icon={TrendingUp} />
        <Stat label="Chargebacks" value={moneyCompact(commissionSummary.chargebacks)} icon={Undo2} hint="Last 12 months" />
        <Stat label="Pending" value={money(commissionSummary.pending)} icon={Wallet} hint="Latest statement" />
      </div>

      <Card>
        <CardHeader title="Net commissions by month" />
        <div className="h-56 px-3 pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisTick} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tick={axisTick}
                tickFormatter={(v) => `${Math.round(Number(v) / 1000)}K`}
              />
              <Tooltip cursor={{ fill: '#f1f5f9' }} formatter={(v) => money(Number(v))} contentStyle={tooltipStyle} />
              <Bar dataKey="net" name="Net commission" fill={BRAND} radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader title="Commission statements" subtitle="One statement per month across all carriers" />
        <TableScroll>
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className={th}>Statement</th>
                <th className={th}>Period</th>
                <th className={`${th} text-right`}>Carriers</th>
                <th className={`${th} text-right`}>Gross</th>
                <th className={`${th} text-right`}>Chargebacks</th>
                <th className={`${th} text-right`}>Net</th>
                <th className={th}>Status</th>
                <th className={th}>Paid on</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {statements.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className={`${td} font-medium text-ink`}>{s.id}</td>
                  <td className={td}>{s.period}</td>
                  <td className={`${td} text-right`}>{s.carriers}</td>
                  <td className={`${td} text-right`}>{money(s.gross)}</td>
                  <td className={`${td} text-right text-rose-600`}>{s.chargebacks ? `−${money(s.chargebacks)}` : '—'}</td>
                  <td className={`${td} text-right font-medium text-ink`}>{money(s.net)}</td>
                  <td className={td}>
                    <StatusBadge value={s.status} />
                  </td>
                  <td className={td}>{s.paidOn ? formatDate(s.paidOn) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </Card>
    </div>
  );
}

export default function Business() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : 'production';
  const setTab = (id: TabId) => setParams(id === 'production' ? {} : { tab: id }, { replace: true });

  return (
    <>
      <PageHeader title="Reports" description="Production, carrier relationships and commissions" />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'production' && <ProductionTab />}
        {tab === 'carriers' && <CarriersTab />}
        {tab === 'commissions' && <CommissionsTab />}
      </div>
    </>
  );
}
