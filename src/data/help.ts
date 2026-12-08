
interface HelpTopic {
  title: string;
  intro: string;
  tips: { title: string; body: string }[];
}

const TOPICS: Record<string, HelpTopic> = {
  dashboard: {
    title: 'Overview',
    intro: 'Your daily overview of the agency: shortcuts, key numbers and recent trends.',
    tips: [
      { title: 'Shortcut cards', body: 'Each card shows a live count for that area. Click one to jump straight there.' },
      {
        title: 'Key numbers',
        body: 'Premium in force is the annual premium of all active policies. Face amount is the total coverage those policies provide.',
      },
      {
        title: 'Production Trends',
        body: 'Compares premiums written with claims paid for the last 12 months. Loss ratio is claims ÷ premiums — lower is better.',
      },
      { title: 'Release Notes', body: 'Recent product updates. Check here after a release to see what changed.' },
    ],
  },
  admin: {
    title: 'Approvals',
    intro: 'Review business waiting on a decision and see who is on your team.',
    tips: [
      {
        title: 'Underwriting queue',
        body: 'Lists the newest pending and in-underwriting policies. Approve or decline each one — in this demo, decisions reset when you refresh.',
      },
      { title: 'Team', body: 'Every agent with their title, region and status. "View all" opens the full Team page.' },
    ],
  },
  security: {
    title: 'Activity Log',
    intro: 'An audit trail of sign-ins and sensitive actions across the agency.',
    tips: [
      { title: 'Severity', body: 'Info is routine activity. Warning needs a look (exports, role changes). Critical needs action now.' },
      { title: 'Filtering', body: 'Use the tabs to show one severity at a time. Counts update with the log.' },
    ],
  },
  clients: {
    title: 'Clients',
    intro: 'Everyone your agency serves, from prospects to long-time policyholders.',
    tips: [
      {
        title: 'Search',
        body: 'Search by name, email, client ID or any of their policy numbers. Press / anywhere to jump to search.',
      },
      { title: 'Status', body: 'Active clients have coverage in force. Prospects are still in the sales process. Inactive clients have lapsed or cancelled.' },
      { title: 'Details', body: 'Click a row to open the client’s profile with their policies, tickets and notes.' },
    ],
  },
  clientDetail: {
    title: 'Client profile',
    intro: 'Everything about one client in one place.',
    tips: [
      { title: 'Policies', body: 'All of the client’s policies with coverage, premium, beneficiary and renewal date.' },
      { title: 'Service tickets', body: 'Requests this client has opened and where each one stands.' },
      { title: 'Notes', body: 'Add notes from calls and meetings. In this demo, notes last until you refresh.' },
    ],
  },
  policies: {
    title: 'Book of Business',
    intro: 'Every policy written through the agency, newest first.',
    tips: [
      { title: 'Filters', body: 'Narrow by product type or status, or search by policy number or client name.' },
      {
        title: 'Statuses',
        body: 'Pending means the application is in. Underwriting means the carrier is reviewing it. Lapsed means premiums stopped.',
      },
      { title: 'Totals', body: 'The numbers under the title add up only the policies that match your filters.' },
    ],
  },
  renewals: {
    title: 'Renewals',
    intro: 'Active policies reaching their anniversary soon — a chance to check in, review coverage and prevent lapses.',
    tips: [
      { title: 'Time window', body: 'Switch between the next 30, 60 and 90 days. Renewals are grouped by month, soonest first.' },
      { title: 'Outreach', body: 'Move each renewal from Not contacted → Contacted → Reviewed as you work it. In this demo, progress resets on refresh.' },
      { title: 'Needs attention', body: 'Renewals within 14 days that nobody has contacted yet are highlighted in red.' },
    ],
  },
  claims: {
    title: 'Claims',
    intro: 'Claims filed against policies your agency wrote, from first report to payment.',
    tips: [
      { title: 'Statuses', body: 'Reported → In review → Approved → Paid. Some claims end as Denied after review.' },
      { title: 'Details', body: 'Click any claim to see the client, policy, beneficiary and a timeline of each step.' },
      { title: 'Claim types', body: 'Death benefit pays the face amount. Accelerated benefit pays part of it early. Waiver of premium covers premiums.' },
    ],
  },
  agents: {
    title: 'Team',
    intro: 'Your team’s production at a glance.',
    tips: [
      { title: 'Ranking', body: 'Agents are ranked by annual premium from their active policies.' },
      { title: 'Licenses', body: 'The state tags show where each agent is licensed to sell.' },
      { title: 'Pending', body: 'Applications still waiting on underwriting or paperwork.' },
    ],
  },
  tickets: {
    title: 'Service Desk',
    intro: 'Service requests from clients, such as beneficiary changes or billing questions.',
    tips: [
      { title: 'Status tabs', body: 'Open is new, In progress is being worked, Waiting on client needs a reply from them.' },
      { title: 'Priority', body: 'Use the priority filter to focus on Urgent and High tickets first.' },
      { title: 'Assignee', body: 'Tickets go to the client’s agent by default.' },
    ],
  },
  notifications: {
    title: 'Notifications',
    intro: 'Updates about policies, tickets and your agency.',
    tips: [{ title: 'Read status', body: 'Unread items are highlighted. Use "Mark all as read" to clear the badge on the bell.' }],
  },
  production: {
    title: 'Reports · Production',
    intro: 'How much business the agency is writing and where it comes from.',
    tips: [
      { title: 'Retention', body: 'The share of issued policies that are still active. Higher means fewer lapses and cancellations.' },
      { title: 'Product mix', body: 'Each product’s share of annual premium in force.' },
      { title: 'Regions', body: 'Production grouped by the region of the writing agent.' },
    ],
  },
  carriers: {
    title: 'Reports · Carriers',
    intro: 'The insurance companies your agency is appointed with. All carriers in this demo are fictional.',
    tips: [
      { title: 'Appointments', body: 'An agency must be appointed with a carrier before it can sell that carrier’s products.' },
      { title: 'Pending', body: 'The appointment paperwork is still being processed, so no policies can be written yet.' },
    ],
  },
  commissions: {
    title: 'Reports · Commissions',
    intro: 'What carriers paid the agency each month.',
    tips: [
      { title: 'Gross vs. net', body: 'Gross is the total commission earned. Net is what was paid after chargebacks.' },
      { title: 'Chargebacks', body: 'Commission taken back when a policy lapses or is cancelled early.' },
      { title: 'Pending', body: 'The latest statement is still being processed and will be paid on the 15th of next month.' },
    ],
  },
  settings: {
    title: 'Settings',
    intro: 'Your profile, notification preferences, agency details and security.',
    tips: [
      { title: 'Saving', body: 'Each tab has its own Save button. In this demo, changes last until you refresh.' },
      { title: 'Profile', body: 'Changing your name or email updates the account menu right away.' },
      { title: 'Notifications', body: 'Turn each type on or off separately for email and in-app.' },
    ],
  },
  general: {
    title: 'Getting around',
    intro: 'Covera helps insurance agencies manage clients, policies and service requests.',
    tips: [
      { title: 'Navigation', body: 'Use the sidebar to move between areas. The button at the top-left collapses it.' },
      { title: 'Search', body: 'Press / to search clients by name, email or policy number.' },
    ],
  },
};

export function helpFor(pathname: string, search: string): HelpTopic {
  if (pathname === '/') {
    const tab = new URLSearchParams(search).get('tab');
    if (tab === 'approvals') return TOPICS.admin;
    if (tab === 'activity') return TOPICS.security;
    return TOPICS.dashboard;
  }
  if (pathname.startsWith('/clients/')) return TOPICS.clientDetail;
  if (pathname.startsWith('/clients')) return TOPICS.clients;
  if (pathname.startsWith('/policies')) return TOPICS.policies;
  if (pathname.startsWith('/renewals')) return TOPICS.renewals;
  if (pathname.startsWith('/claims')) return TOPICS.claims;
  if (pathname.startsWith('/agents')) return TOPICS.agents;
  if (pathname.startsWith('/tickets')) return TOPICS.tickets;
  if (pathname.startsWith('/notifications')) return TOPICS.notifications;
  if (pathname.startsWith('/business')) {
    const tab = new URLSearchParams(search).get('tab');
    if (tab === 'carriers') return TOPICS.carriers;
    if (tab === 'commissions') return TOPICS.commissions;
    return TOPICS.production;
  }
  if (pathname.startsWith('/settings')) return TOPICS.settings;
  return TOPICS.general;
}
