# Covera: Agency Management Platform (Demo)

A front-end demo of an agency management platform for a **fictional** insurance agency. Agents and admins can work with clients, policies, renewals, claims, service tickets and production reports.

> **Demo only.** Covera is not a real company. Every client, policy, agent and figure in this app is randomly generated with [Faker](https://fakerjs.dev/). There's no backend, no real authentication and no real data.

## Features

- **Demo sign-in.** One click on *Continue as demo user*. No accounts, and no password is ever collected.
- **Home** with shortcut cards, portfolio KPIs, release notes and a 12-month premiums vs. claims chart.
- **Approvals** with an underwriting queue (approve or decline; resets on refresh) and a team overview.
- **Activity log** with severity filters.
- **Clients**: search by name, email, client ID or policy number, filter by status, and open a client detail page with policies, tickets and notes.
- **Book of Business**: filter by product type and status, with face amount, premium and renewal dates.
- **Team**: production cards ranked by premium in force.
- **Renewals**: upcoming policy anniversaries for the next 30/60/90 days, grouped by month, with outreach tracking.
- **Claims**: claims from report to payment, with status filters and a per-claim timeline.
- **Service Desk**: a service request queue with status tabs and priority filters.
- **Reports**: production by product and region, fictional carrier appointments, and monthly commission statements.
- **Settings**: profile, notification preferences, agency details and security.
- **Help window** that follows the page you're on and can be dragged anywhere (press `?`).
- A collapsible sidebar that remembers your choice, a global search you can open by pressing `/`, and a notifications dropdown.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Icons | Lucide |
| Mock data | Faker (seeded, so data is stable between reloads) |

## Getting started

Requires Node 20.19 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # production build to dist/
npm run preview    # serve the production build locally
npm run typecheck  # TypeScript type check
```

## Project structure

```
src/
  assets/              # login background image
  components/          # layout (sidebar, top bar, help window) and shared UI
  config/brand.ts      # fictional brand name and demo user
  data/                # generated data: clients, policies, claims, reports, help text
  lib/                 # demo auth, notifications, formatting and small helpers
  pages/               # one file per route; Home tabs are in pages/home/
```

## Deploying

The repo includes `vercel.json` (Vercel) and `public/_redirects` (Netlify) so client-side routes work on refresh. Import the repo into either service and use the default Vite settings (build command: `npm run build`, output folder: `dist`).

## Photo credits

All photos are from [Unsplash](https://unsplash.com) and free to use under the Unsplash License.

- Login background: BoliviaInteligente
- Home shortcut cards: Cytonn Photography (Clients), Scott Graham (Book of Business), Petr Macháček (Service Desk), Paymo (Team)

## License

MIT. See [LICENSE](LICENSE).
