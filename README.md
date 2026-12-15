# Crowd Management System – Frontend

A responsive single-page dashboard for monitoring live crowd occupancy, footfall, dwell time and
demographics across multiple sites, with real-time alerts over Socket.IO.

**Live demo:** _add your deployed URL here_

## Features

| Screen | What it does |
| --- | --- |
| **Login** | Email + password with masked input and a show/hide toggle, client-side validation, inline error on failed sign-in (401), redirect to the page you came from. |
| **Overview** | Live Occupancy (Socket.IO `live_occupancy`), Today's Footfall and Avg Dwell Time, each compared with the same window yesterday. Occupancy time series with a yesterday overlay and a **LIVE** marker. Demographics donut plus a Male vs Female time series. |
| **Crowd Entries** | Paginated entry/exit records (name, sex, zone, entry, exit, dwell). Visitors still inside are flagged. Page-size selector, and the previous page stays on screen while the next one loads. |
| **Alerts** | Bell icon with an unread badge. A slide-in drawer streams Socket.IO `alert` events, with severity filters and a site / all-sites toggle. |

Across the app:

- **Site switcher**: every metric reloads for the chosen site, and the choice is remembered.
- **Time range**: Today, Yesterday or Last 7 days. Comparisons follow the range automatically.
- **Timezone-aware**: "Today" and every timestamp use the site's own timezone (from `/api/sites`), not the browser's.
- **Resilient**: per-widget skeletons, error states with *Try again*, request timeouts and abort-on-unmount, plus an app-level error boundary.
- **Secure**: every page except login is protected. The JWT lives in `sessionStorage` and is never logged. The app signs out automatically when the token expires or the API returns 401.
- **Responsive**: works from 360px phones to wide desktops. The sidebar collapses on desktop and becomes an off-canvas drawer on mobile, and tables scroll horizontally.
- **Accessible**: semantic landmarks, keyboard-operable custom selects (↑ ↓ Enter Esc), focus rings, `aria-live` alerts, and `prefers-reduced-motion` respected.

## Tech stack

- **React 19 + TypeScript (strict)**, built with **Vite**
- **React Router** with route-level code splitting (`React.lazy`)
- **Recharts** for charts and **socket.io-client** for real-time data
- **CSS Modules + design tokens** (CSS custom properties). No UI framework, so the bundle stays small and the styling is fully custom.

## Getting started

Requires Node.js 20+.

```bash
git clone https://github.com/Audi-Meghana/Audi-Meghana-Crowd-Management-System-KloudSpot.git
cd Audi-Meghana-Crowd-Management-System-KloudSpot
npm install
npm run dev          # http://localhost:5173
```

Staging test accounts are listed in the assessment brief.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server against the staging API |
| `npm run dev -- --mode mock` | Dev server with deterministic **sample analytics data** (login still uses the real auth API) |
| `npm run build` | Type-check and production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

### Configuration

Copy `.env.example` to `.env` to override any of these defaults:

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://hiring-dev.internal.kloudspot.com` | REST API origin |
| `VITE_SOCKET_URL` | `https://hiring-dev.internal.kloudspot.com` | Socket.IO origin |
| `VITE_API_TIMEOUT_MS` | `60000` | Per-request timeout for analytics calls |
| `VITE_USE_MOCKS` | `false` | `true` serves sample data instead of calling the API |

## Architecture

```
src/
├── api/            # The only place that talks to the backend
│   ├── index.ts    #   authApi / sitesApi / analyticsApi (mock or REST, chosen by env)
│   ├── normalize.ts#   maps raw payloads → stable internal models
│   └── mock.ts     #   deterministic sample data
├── components/
│   ├── charts/     # Occupancy, demographics area and donut charts, tooltip, legend, theme
│   ├── layout/     # AppLayout, Sidebar, Topbar, AlertsDrawer
│   └── ui/         # Card, Button, Select, Pagination, KpiCard, Skeleton, states…
├── context/        # AuthProvider, SiteProvider (site + time range), LiveProvider (socket)
├── hooks/          # useQuery (SWR cache), useDashboardData, useLive*, useCountUp…
├── lib/            # http client, time/timezone helpers, live store, storage, jwt
├── pages/          # Login, Dashboard, Entries, NotFound (each lazy-loaded)
├── routes/         # ProtectedRoute
├── styles/         # tokens.css (design tokens) + global.css
└── types/          # API contracts from Swagger plus the observed socket payloads
```

### Design decisions

- **One API boundary.** Components never call `fetch`. They use `analyticsApi.*`, which returns
  normalized models (`OccupancyPoint`, `DemographicsPoint`, …). The occupancy and demographics responses have no
  schema in Swagger, so `normalize.ts` accepts the observed shape (`buckets[].utc/avg/male/female`)
  and tolerates common variants. A backend change touches one file.
- **`useQuery`: a small stale-while-revalidate cache.** It shares in-flight requests between
  components, caches by key (so navigating back is instant), and aborts a request only when no
  component is still waiting for it, which keeps it safe under StrictMode double-mounting. The API mirrors
  TanStack Query, so swapping that in later only changes `hooks/useQuery.ts`.
- **Socket data lives outside React state.** Socket.IO events go into a tiny external store
  (`lib/liveStore.ts`) that components read with `useSyncExternalStore`. A burst of
  `live_occupancy` events re-renders only the KPI and the chart that use them, not the whole tree.
  One socket per session, with automatic reconnection and a visible connection status.
- **HTTP layer is framework-agnostic.** `lib/http.ts` handles base URL, bearer token, timeouts,
  abort and error mapping. `AuthProvider` injects the token getter and the 401 handler before any child
  renders, so the first request after a page reload is already authenticated.
- **Like-for-like comparisons.** "Today vs yesterday" compares today 00:00 → now with yesterday
  00:00 → the same time of day, in the site's timezone, rather than with a full day.
- **Design tokens.** Colour, type, radius, shadow and motion are CSS variables in
  `styles/tokens.css`, so the theme can be changed in one place. Chart colours were checked for
  colour-vision-deficiency separation.

## Deployment

The output is a static SPA. `vercel.json`, `netlify.toml` and `public/_redirects` already rewrite
all routes to `index.html`.

- **Vercel:** import the repo. The framework preset is Vite, the build command is `npm run build` and the output folder is `dist`.
- **Netlify:** import the repo. `netlify.toml` already configures the build.
