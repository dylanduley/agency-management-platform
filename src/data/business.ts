import { hash } from '../lib/hash';
import { agents, clients, monthly, policies, POLICY_TYPES, type Policy, type PolicyType } from './mock';

const monthsAgo = (m: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() - m);
  return d;
};

export interface Carrier {
  id: string;
  name: string;
  rating: string;
  products: PolicyType[];
  appointed: Date;
  status: 'Active' | 'Pending';
}

export const carriers: Carrier[] = [
  { id: 'vellmar', name: 'Vellmar Life', rating: 'A+', products: ['Term Life', 'Whole Life', 'Universal Life'], appointed: monthsAgo(74), status: 'Active' },
  { id: 'quillfield', name: 'Quillfield Mutual', rating: 'A', products: ['Whole Life', 'Final Expense'], appointed: monthsAgo(51), status: 'Active' },
  { id: 'larkhaven', name: 'Larkhaven Assurance', rating: 'A', products: ['Term Life', 'Universal Life', 'Variable Universal Life'], appointed: monthsAgo(38), status: 'Active' },
  { id: 'ostrey', name: 'Ostrey National', rating: 'A-', products: ['Term Life', 'Final Expense'], appointed: monthsAgo(19), status: 'Active' },
  { id: 'pemberline', name: 'Pemberline Insurance Co.', rating: 'A', products: ['Whole Life', 'Variable Universal Life'], appointed: monthsAgo(1), status: 'Pending' },
];

function carrierFor(p: Policy): Carrier | undefined {
  const options = carriers.filter((c) => c.status === 'Active' && c.products.includes(p.type));
  return options.length ? options[hash(p.id) % options.length] : undefined;
}

export const carrierStats = carriers.map((c) => {
  const own = policies.filter((p) => carrierFor(p)?.id === c.id);
  const active = own.filter((p) => p.status === 'Active');
  return {
    carrier: c,
    policies: own.length,
    activePolicies: active.length,
    premium: active.reduce((s, p) => s + p.annualPremium, 0),
    appointedAgents: new Set(own.map((p) => p.agentId)).size,
  };
});

const activePolicies = policies.filter((p) => p.status === 'Active');
const totalActivePremium = activePolicies.reduce((s, p) => s + p.annualPremium, 0);

export const productMix = POLICY_TYPES.map((type) => {
  const list = activePolicies.filter((p) => p.type === type);
  const premium = list.reduce((s, p) => s + p.annualPremium, 0);
  return { type, count: list.length, premium, share: totalActivePremium ? premium / totalActivePremium : 0 };
}).sort((a, b) => b.premium - a.premium);

const REGIONS = [...new Set(agents.map((a) => a.region))].sort();

export const regionProduction = REGIONS.map((region) => {
  const regionAgents = agents.filter((a) => a.region === region).map((a) => a.id);
  const list = activePolicies.filter((p) => regionAgents.includes(p.agentId));
  const premium = list.reduce((s, p) => s + p.annualPremium, 0);
  return {
    region,
    agents: regionAgents.length,
    clients: clients.filter((c) => regionAgents.includes(c.agentId)).length,
    policies: list.length,
    premium,
    share: totalActivePremium ? premium / totalActivePremium : 0,
  };
}).sort((a, b) => b.premium - a.premium);

const issued = policies.filter((p) => p.status !== 'Pending' && p.status !== 'Underwriting');

export const productionSummary = {
  premiumWritten: monthly.reduce((s, m) => s + m.premiums, 0),
  newPolicies: monthly.reduce((s, m) => s + m.newPolicies, 0),
  avgPremium: activePolicies.length ? Math.round(totalActivePremium / activePolicies.length) : 0,
  retention: issued.length ? activePolicies.length / issued.length : 0,
};

export interface Statement {
  id: string;
  period: string;
  carriers: number;
  gross: number;
  chargebacks: number;
  net: number;
  status: 'Paid' | 'Pending';
  paidOn: Date | null;
  month: string;
}

export const statements: Statement[] = monthly
  .map((m, i): Statement => {
    const h = hash(`${m.month}-${m.year}`);
    const gross = Math.round((m.premiums * (0.38 + (h % 9) / 100)) / 10) * 10;
    const chargebacks = Math.round((gross * (h % 5)) / 100 / 10) * 10;
    const isLatest = i === monthly.length - 1;
    const paidOn = new Date(m.year, m.monthIndex + 1, 15);
    return {
      id: `ST-${m.year}-${String(i + 1).padStart(2, '0')}`,
      period: `${m.month} ${m.year}`,
      carriers: carriers.filter((c) => c.status === 'Active').length - (h % 2),
      gross,
      chargebacks,
      net: gross - chargebacks,
      status: isLatest ? 'Pending' : 'Paid',
      paidOn: isLatest ? null : paidOn,
      month: m.month,
    };
  })
  .reverse();

export const commissionSummary = {
  net: statements.reduce((s, st) => s + st.net, 0),
  chargebacks: statements.reduce((s, st) => s + st.chargebacks, 0),
  pending: statements.filter((s) => s.status === 'Pending').reduce((s, st) => s + st.net, 0),
  avgMonthly: Math.round(statements.reduce((s, st) => s + st.net, 0) / statements.length),
};
