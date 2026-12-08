import { faker } from '@faker-js/faker/locale/en';

faker.seed(2026);

export type PolicyType = 'Term Life' | 'Whole Life' | 'Universal Life' | 'Variable Universal Life' | 'Final Expense';
type PolicyStatus = 'Active' | 'Pending' | 'Underwriting' | 'Lapsed' | 'Cancelled';
type ClientStatus = 'Active' | 'Prospect' | 'Inactive';
export type TicketStatus = 'Open' | 'In progress' | 'Waiting on client' | 'Resolved';
type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type Severity = 'Info' | 'Warning' | 'Critical';

export const POLICY_TYPES: PolicyType[] = [
  'Term Life',
  'Whole Life',
  'Universal Life',
  'Variable Universal Life',
  'Final Expense',
];
export const POLICY_STATUSES: PolicyStatus[] = ['Active', 'Pending', 'Underwriting', 'Lapsed', 'Cancelled'];
export const CLIENT_STATUSES: ClientStatus[] = ['Active', 'Prospect', 'Inactive'];
export const TICKET_STATUSES: TicketStatus[] = ['Open', 'In progress', 'Waiting on client', 'Resolved'];
export const TICKET_PRIORITIES: TicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];

export interface Agent {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  region: string;
  licenseStates: string[];
  joined: Date;
  status: 'Active' | 'On leave';
}

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  dob: Date;
  agentId: string;
  since: Date;
  status: ClientStatus;
}

export interface Policy {
  id: string;
  clientId: string;
  agentId: string;
  type: PolicyType;
  status: PolicyStatus;
  faceAmount: number;
  annualPremium: number;
  issued: Date;
  renewal: Date;
  beneficiary: string;
}

export interface Ticket {
  id: string;
  subject: string;
  category: string;
  clientId: string;
  assigneeId: string;
  priority: TicketPriority;
  status: TicketStatus;
  created: Date;
}

interface SecurityEvent {
  id: string;
  time: Date;
  user: string;
  action: string;
  severity: Severity;
  ip: string;
  location: string;
}

interface Notification {
  id: string;
  title: string;
  body: string;
  time: Date;
  read: boolean;
  to?: string;
}

export interface Release {
  version: string;
  date: Date;
  items: { tag: 'New' | 'Improved' | 'Fixed'; text: string }[];
}

const REGIONS = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'];
const STATES = ['NY', 'NJ', 'PA', 'MA', 'CT', 'FL', 'GA', 'NC', 'OH', 'IL', 'MI', 'TX', 'AZ', 'CO', 'CA', 'WA'];

const fakePhone = () => `(${faker.number.int({ min: 201, max: 989 })}) 555-01${faker.string.numeric(2)}`;
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000);
const daysAgo = (d: number) => hoursAgo(d * 24);
const yearsBetween = (a: Date, b: Date) => (b.getTime() - a.getTime()) / (365.25 * 24 * 3600 * 1000);

export const agents: Agent[] = Array.from({ length: 12 }, (_, i) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    id: `AG-${101 + i}`,
    name: `${firstName} ${lastName}`,
    title: i === 0 ? 'Agency Principal' : faker.helpers.arrayElement(['Senior Agent', 'Agent', 'Agent', 'Associate Agent']),
    email: faker.internet.exampleEmail({ firstName, lastName }).toLowerCase(),
    phone: fakePhone(),
    region: faker.helpers.arrayElement(REGIONS),
    licenseStates: faker.helpers.arrayElements(STATES, { min: 2, max: 6 }),
    joined: faker.date.past({ years: 8 }),
    status: faker.helpers.weightedArrayElement<Agent['status']>([
      { weight: 9, value: 'Active' },
      { weight: 1, value: 'On leave' },
    ]),
  };
});

export const clients: Client[] = Array.from({ length: 140 }, (_, i) => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    id: `CL-${10001 + i}`,
    firstName,
    lastName,
    email: faker.internet.exampleEmail({ firstName, lastName }).toLowerCase(),
    phone: fakePhone(),
    city: faker.location.city(),
    state: faker.helpers.arrayElement(STATES),
    dob: faker.date.birthdate({ mode: 'age', min: 24, max: 78 }),
    agentId: faker.helpers.arrayElement(agents).id,
    since: faker.date.past({ years: 10 }),
    status: faker.helpers.weightedArrayElement<ClientStatus>([
      { weight: 7, value: 'Active' },
      { weight: 2, value: 'Prospect' },
      { weight: 1, value: 'Inactive' },
    ]),
  };
});

const FACE: Record<PolicyType, [number, number, number]> = {
  'Term Life': [250_000, 2_000_000, 50_000],
  'Whole Life': [50_000, 1_000_000, 25_000],
  'Universal Life': [100_000, 1_500_000, 50_000],
  'Variable Universal Life': [250_000, 3_000_000, 50_000],
  'Final Expense': [5_000, 35_000, 1_000],
};

const RATE: Record<PolicyType, number> = {
  'Term Life': 0.9,
  'Whole Life': 14,
  'Universal Life': 8,
  'Variable Universal Life': 9,
  'Final Expense': 45,
};

export const policies: Policy[] = [];
let policySeq = 0;

for (const client of clients) {
  const count =
    client.status === 'Prospect' ? faker.number.int({ min: 0, max: 1 }) : faker.number.int({ min: 1, max: 3 });

  for (let k = 0; k < count; k++) {
    const type: PolicyType =
      client.status === 'Prospect'
        ? faker.helpers.arrayElement<PolicyType>(['Term Life', 'Whole Life'])
        : faker.helpers.weightedArrayElement<PolicyType>([
            { weight: 5, value: 'Term Life' },
            { weight: 3, value: 'Whole Life' },
            { weight: 2, value: 'Universal Life' },
            { weight: 1, value: 'Variable Universal Life' },
            { weight: 1, value: 'Final Expense' },
          ]);

    const [min, max, step] = FACE[type];
    const faceAmount = faker.number.int({ min: min / step, max: max / step }) * step;
    const age = Math.floor(yearsBetween(client.dob, new Date()));
    const ageFactor = Math.pow(1.07, age - 40);
    const annualPremium = Math.max(
      120,
      Math.round((faceAmount / 1000) * RATE[type] * ageFactor * faker.number.float({ min: 0.85, max: 1.15 })),
    );

    const status: PolicyStatus =
      client.status === 'Prospect'
        ? faker.helpers.arrayElement<PolicyStatus>(['Pending', 'Underwriting'])
        : client.status === 'Inactive'
          ? faker.helpers.arrayElement<PolicyStatus>(['Lapsed', 'Cancelled'])
          : faker.helpers.weightedArrayElement<PolicyStatus>([
              { weight: 14, value: 'Active' },
              { weight: 2, value: 'Underwriting' },
              { weight: 2, value: 'Pending' },
              { weight: 1, value: 'Lapsed' },
            ]);

    const issued =
      status === 'Pending' || status === 'Underwriting'
        ? faker.date.recent({ days: 45 })
        : faker.date.between({ from: client.since, to: new Date() });

    const renewal = new Date(issued);
    renewal.setFullYear(new Date().getFullYear());
    if (renewal < new Date()) renewal.setFullYear(renewal.getFullYear() + 1);

    policySeq += 1;
    policies.push({
      id: `CV-${String(4_100_000 + policySeq * 37)}`,
      clientId: client.id,
      agentId: client.agentId,
      type,
      status,
      faceAmount,
      annualPremium,
      issued,
      renewal,
      beneficiary: `${faker.person.firstName()} ${client.lastName}`,
    });
  }
}

const TICKET_SUBJECTS: [string, string][] = [
  ['Beneficiary change request', 'Policy service'],
  ['Address update', 'Policy service'],
  ['Name change after marriage', 'Policy service'],
  ['Copy of policy contract', 'Policy service'],
  ['Premium payment failed', 'Billing'],
  ['Update payment method', 'Billing'],
  ['Duplicate billing notice', 'Billing'],
  ['Annual statement not received', 'Billing'],
  ['Paramedical exam scheduling', 'Underwriting'],
  ['Request for APS from physician', 'Underwriting'],
  ['Term conversion option inquiry', 'Conversion'],
  ['Loan against cash value', 'Policy service'],
  ['Lapse notice — reinstatement request', 'Policy service'],
  ['Death claim paperwork', 'Claims'],
  ['Question about adding a rider', 'General'],
];

export const tickets: Ticket[] = Array.from({ length: 48 }, (_, i) => {
  const client = faker.helpers.arrayElement(clients);
  const [subject, category] = faker.helpers.arrayElement(TICKET_SUBJECTS);
  return {
    id: `TK-${2400 + i}`,
    subject,
    category,
    clientId: client.id,
    assigneeId: client.agentId,
    priority: faker.helpers.weightedArrayElement<TicketPriority>([
      { weight: 3, value: 'Low' },
      { weight: 4, value: 'Medium' },
      { weight: 2, value: 'High' },
      { weight: 1, value: 'Urgent' },
    ]),
    status: faker.helpers.weightedArrayElement<TicketStatus>([
      { weight: 3, value: 'Open' },
      { weight: 3, value: 'In progress' },
      { weight: 2, value: 'Waiting on client' },
      { weight: 4, value: 'Resolved' },
    ]),
    created: faker.date.recent({ days: 40 }),
  };
}).sort((a, b) => b.created.getTime() - a.created.getTime());

const SECURITY_ACTIONS: [string, Severity][] = [
  ['Signed in', 'Info'],
  ['Signed in', 'Info'],
  ['Signed out', 'Info'],
  ['MFA challenge passed', 'Info'],
  ['Password reset requested', 'Info'],
  ['Failed sign-in attempt', 'Warning'],
  ['Exported client list (CSV)', 'Warning'],
  ['User role changed to Admin', 'Warning'],
  ['Viewed restricted client field', 'Warning'],
  ['API key created', 'Warning'],
  ['Account locked after 5 failed attempts', 'Critical'],
  ['Sign-in from unrecognized device', 'Critical'],
];

export const securityEvents: SecurityEvent[] = Array.from({ length: 64 }, (_, i) => {
  const [action, severity] = faker.helpers.arrayElement(SECURITY_ACTIONS);
  return {
    id: `EV-${9000 + i}`,
    time: faker.date.recent({ days: 14 }),
    user: faker.helpers.arrayElement(agents).email,
    action,
    severity,
    ip: faker.internet.ipv4(),
    location: `${faker.location.city()}, ${faker.helpers.arrayElement(STATES)}`,
  };
}).sort((a, b) => b.time.getTime() - a.time.getTime());

export const monthly = Array.from({ length: 12 }, (_, i) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 11 + i);
  return {
    month: d.toLocaleString('en-US', { month: 'short' }),
    monthIndex: d.getMonth(),
    year: d.getFullYear(),
    premiums: faker.number.int({ min: 42, max: 78 }) * 1000,
    claims: faker.number.int({ min: 16, max: 52 }) * 1000,
    newPolicies: faker.number.int({ min: 6, max: 22 }),
  };
});

const agentById = new Map(agents.map((a) => [a.id, a]));
export const clientById = new Map(clients.map((c) => [c.id, c]));

export const policiesByClient = new Map<string, Policy[]>();
for (const p of policies) {
  const list = policiesByClient.get(p.clientId) ?? [];
  list.push(p);
  policiesByClient.set(p.clientId, list);
}

export const clientName = (id: string) => {
  const c = clientById.get(id);
  return c ? `${c.firstName} ${c.lastName}` : 'Unknown client';
};
export const agentName = (id: string) => agentById.get(id)?.name ?? 'Unassigned';

export function portfolioStats() {
  const active = policies.filter((p) => p.status === 'Active');
  return {
    activePolicies: active.length,
    premiumInForce: active.reduce((sum, p) => sum + p.annualPremium, 0),
    faceInForce: active.reduce((sum, p) => sum + p.faceAmount, 0),
    pending: policies.filter((p) => p.status === 'Pending' || p.status === 'Underwriting').length,
    openTickets: tickets.filter((t) => t.status !== 'Resolved').length,
    activeClients: clients.filter((c) => c.status === 'Active').length,
  };
}

const underwritingPolicy = policies.find((p) => p.status === 'Underwriting') ?? policies[0];
const urgentTicket = tickets.find((t) => t.priority === 'Urgent') ?? tickets[0];

export const notifications: Notification[] = [
  {
    id: 'n1',
    title: 'Policy moved to underwriting',
    body: `${underwritingPolicy.id} for ${clientName(underwritingPolicy.clientId)} is now with underwriting.`,
    time: hoursAgo(1),
    read: false,
    to: `/clients/${underwritingPolicy.clientId}`,
  },
  {
    id: 'n2',
    title: 'Urgent ticket assigned',
    body: `${urgentTicket.id}: ${urgentTicket.subject} (${clientName(urgentTicket.clientId)}).`,
    time: hoursAgo(3),
    read: false,
    to: '/tickets',
  },
  {
    id: 'n3',
    title: 'Monthly production report ready',
    body: 'Your agency production summary for last month is available under Reports.',
    time: daysAgo(1),
    read: true,
    to: '/business',
  },
  {
    id: 'n4',
    title: 'License renewal reminder',
    body: 'Two agents have state licenses expiring in the next 60 days.',
    time: daysAgo(2),
    read: true,
    to: '/agents',
  },
  {
    id: 'n5',
    title: 'Scheduled maintenance',
    body: 'Covera will be briefly unavailable Sunday 2:00–2:30 AM ET.',
    time: daysAgo(4),
    read: true,
  },
];

export const changelog: Release[] = [
  {
    version: '0.4.0',
    date: daysAgo(3),
    items: [
      { tag: 'New', text: 'Approvals tab with an underwriting queue' },
      { tag: 'Improved', text: 'Client search now matches policy numbers' },
      { tag: 'Fixed', text: 'Renewal dates no longer show in the past' },
    ],
  },
  {
    version: '0.3.0',
    date: daysAgo(16),
    items: [
      { tag: 'New', text: 'Activity log with severity filters' },
      { tag: 'Improved', text: 'Team cards show premium in force' },
      { tag: 'Fixed', text: 'Agent totals no longer count lapsed policies' },
    ],
  },
  {
    version: '0.2.0',
    date: daysAgo(34),
    items: [
      { tag: 'New', text: 'Service desk queue for policy service requests' },
      { tag: 'Improved', text: 'Collapsible sidebar remembers your preference' },
    ],
  },
];
