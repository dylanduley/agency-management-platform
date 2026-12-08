import { hash } from '../lib/hash';
import { policies, type Policy } from './mock';

export type ClaimStatus = 'Reported' | 'In review' | 'Approved' | 'Paid' | 'Denied';
type ClaimType = 'Death benefit' | 'Accelerated benefit' | 'Waiver of premium';

export const CLAIM_STATUSES: ClaimStatus[] = ['Reported', 'In review', 'Approved', 'Paid', 'Denied'];

export interface Claim {
  id: string;
  policy: Policy;
  type: ClaimType;
  amount: number;
  filed: Date;
  status: ClaimStatus;
  steps: { label: ClaimStatus; date: Date }[];
}

const DAY = 24 * 3600 * 1000;
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);

function claimTypeFor(p: Policy, h: number): ClaimType {
  if (p.type === 'Final Expense') return 'Death benefit';
  return (['Death benefit', 'Death benefit', 'Accelerated benefit', 'Waiver of premium'] as const)[h % 4];
}

function amountFor(p: Policy, type: ClaimType, h: number) {
  if (type === 'Death benefit') return p.faceAmount;
  if (type === 'Accelerated benefit') return Math.round((p.faceAmount * (25 + (h % 26))) / 100 / 1000) * 1000;
  return p.annualPremium;
}

function statusFor(daysAgo: number, h: number): ClaimStatus {
  if (daysAgo < 4) return 'Reported';
  if (daysAgo < 16) return h % 5 === 0 ? 'Denied' : 'In review';
  if (daysAgo < 24) return h % 6 === 0 ? 'Denied' : 'Approved';
  return h % 7 === 0 ? 'Denied' : 'Paid';
}

export const claims: Claim[] = policies
  .filter((p) => (p.status === 'Active' || p.status === 'Lapsed') && hash(`${p.id}:claim`) % 8 === 0)
  .map((p, i) => {
    const h = hash(`${p.id}:claim`);
    const daysAgo = h % 120;
    const filed = new Date(Date.now() - daysAgo * DAY);
    const type = claimTypeFor(p, h >>> 3);
    const status = statusFor(daysAgo, h >>> 5);

    const steps: Claim['steps'] = [{ label: 'Reported', date: filed }];
    if (status !== 'Reported') steps.push({ label: 'In review', date: addDays(filed, 3) });
    if (status === 'Denied') steps.push({ label: 'Denied', date: addDays(filed, Math.min(daysAgo, 14)) });
    if (status === 'Approved' || status === 'Paid') steps.push({ label: 'Approved', date: addDays(filed, 15) });
    if (status === 'Paid') steps.push({ label: 'Paid', date: addDays(filed, 21 + (h % 5)) });

    return {
      id: `CLM-${5100 + i * 7}`,
      policy: p,
      type,
      amount: amountFor(p, type, h),
      filed,
      status,
      steps,
    };
  })
  .sort((a, b) => b.filed.getTime() - a.filed.getTime());

const paid = claims.filter((c) => c.status === 'Paid');

export const claimSummary = {
  open: claims.filter((c) => c.status === 'Reported' || c.status === 'In review').length,
  inReview: claims
    .filter((c) => c.status === 'Reported' || c.status === 'In review')
    .reduce((s, c) => s + c.amount, 0),
  paidAmount: paid.reduce((s, c) => s + c.amount, 0),
  avgDaysToPay: paid.length
    ? Math.round(
        paid.reduce((s, c) => s + (c.steps[c.steps.length - 1].date.getTime() - c.filed.getTime()) / DAY, 0) /
          paid.length,
      )
    : 0,
};
