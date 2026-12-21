# Finmantri PWA and API

This repository contains the Finmantri progressive web app (PWA) and its Member 2 API as one npm-workspace monorepo. Customer and Finpartner profile details are backed by the API and SQLite. Authentication screens and several other customer/partner workflows are still mock-backed; read [Current integration status](#current-integration-status) before publishing.

## Repository structure

```text
.
├── finmantri-pwa/                  React, TypeScript, Vite and PWA
│   ├── public/                     PWA assets and icons
│   └── src/
│       ├── api/                    API clients, auth/profile helpers
│       ├── components/             Shared screen components
│       ├── pages/customer/         Customer screens
│       ├── pages/partner/          Finpartner screens
│       ├── routes.tsx              Client-side routes
│       ├── styles/                 Design tokens and styles
│       └── utils/                  Frontend validation/calculators
├── backend/
│   ├── migrations/                 SQLite schema migrations
│   ├── data/proposals/             Seed proposal JSON (not runtime profile data)
│   ├── docs/                       Backend report and open decisions
│   ├── openapi/                    Member 2 API draft
│   ├── src/
│   │   ├── core/                   Validation, errors, money and request context
│   │   ├── db/                     Database connection, migrations and seed
│   │   ├── integrations/           Member 1 auth/audit and vendor seams
│   │   ├── routes/                 Customer, partner, public and admin APIs
│   │   └── services/               Profile-image, lead and wallet services
│   ├── scripts/                    Explicit migration/seed commands
│   └── test/                       Backend API and service tests
├── package.json                    Root workspace scripts
└── package-lock.json               Reproducible dependency lockfile
```

Runtime SQLite files and uploaded profile images are created under `backend/data/` and are excluded from Git. See [Profile database and images](#profile-database-and-images).

## Customer and Finpartner flows

The PWA renders customer and Finpartner (the partner role in the API) screens from `finmantri-pwa/src/routes.tsx`. With an authenticated session established, their profile screens fetch profile data when opened, submit changes to the API, and load the saved values again on navigation or page reload. The current mock auth session is in memory, so a full browser reload requires signing in again:

| Profile action | Customer API | Finpartner API |
|---|---|---|
| Read basic and address details | `GET /api/v1/customer/profile` | `GET /api/v1/partner/profile` |
| Save basic details | `PUT /api/v1/customer/profile/basic` | `PUT /api/v1/partner/profile/basic` |
| Save communication address | `PUT /api/v1/customer/profile/address` | `PUT /api/v1/partner/profile/address` |
| Upload profile photo | `PUT /api/v1/customer/profile/avatar` | `PUT /api/v1/partner/profile/avatar` |
| Read profile photo | `GET /api/v1/customer/profile/avatar` | `GET /api/v1/partner/profile/avatar` |

Customer details appear on the customer profile and Home screens. Finpartner details appear on partner profile, basic/address forms, Home, menu, visiting-card and QR views. The backend scopes profile rows and photos to the authenticated actor and role; a customer token cannot access partner profile routes or vice versa.

The request path is:

```text
PWA screen -> src/api/customer.ts or src/api/partner.ts
           -> API_BASE_URL (/api/v1 by default)
           -> Vite development proxy (/api -> backend)
           -> Express route -> actor-scoped SQLite row / private avatar file
```

The API also exposes lead, product/content, training, calculator, wallet and administrative routes. The PWA has not connected every one of these features to the API yet; see [Current integration status](#current-integration-status).

## Requirements and local setup

- Node.js `22.x` (the backend requires `>=22 <23`)
- npm
- Git

From the repository root, install the locked dependencies:

```powershell
npm ci
```

Optional environment files can be created from the examples. They contain no deployment credentials:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item finmantri-pwa\.env.example finmantri-pwa\.env.local
```

The PWA uses same-origin `/api/v1` by default, so no frontend environment file is required for local development. The backend runs schema migrations and repeatable proposal seeding on startup. They can also be run explicitly:

```powershell
npm run migrate
npm run seed
```

Start both development servers:

```powershell
npm run dev
```

Default local addresses are the Vite PWA at `http://localhost:5173/` and the loopback-only API at `http://127.0.0.1:3000/`. If a port is already in use, the dev server may select another port or fail; use the actual startup output. The Vite dev server proxies `/api`, `/p` and `/health` to `VITE_API_PROXY_TARGET` (default `http://127.0.0.1:3000`). Check API health at `/health`; a healthy response is `{"data":{"status":"ok"}}`.

To run one workspace only:

```powershell
npm run dev:frontend
npm run dev:backend
```

## Root commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the PWA and API together |
| `npm run dev:frontend` | Start only Vite |
| `npm run dev:backend` | Start only the API |
| `npm run migrate` | Apply pending SQLite migrations |
| `npm run seed` | Seed proposal/catalogue data |
| `npm run typecheck` | Typecheck both workspaces |
| `npm test` | Run frontend and backend test suites |
| `npm run test:frontend` | Run frontend tests |
| `npm run test:backend` | Run backend tests |
| `npm run build` | Build the PWA and compile the API |
| `npm run start:backend` | Run the compiled API after building |

The PWA's standalone preview command is `npm run preview --workspace finmantri-pwa`.

## Profile database and images

The default SQLite file is `backend\data\finmantri.sqlite`, relative to the backend workspace working directory. Customer profile rows are stored in `customer_profiles`; Finpartner rows are stored in `partner_profiles`. `DATABASE_PATH` can override the database file.

To inspect profile fields locally with the SQLite CLI:

```powershell
sqlite3 backend\data\finmantri.sqlite "SELECT customer_actor_id, full_name, email, mobile, address_city, basic_status, address_status, updated_at FROM customer_profiles;"
sqlite3 backend\data\finmantri.sqlite "SELECT actor_id, display_name, email, mobile, occupation, experience_years, address_city, basic_status, address_status, updated_at FROM partner_profiles;"
```

Alternatively, open the file in DB Browser for SQLite. Avoid sharing unredacted query output: names, contact details and addresses are private data.

Profile photos are limited to JPEG or PNG and 2 MiB. The API checks the media type and file signature, writes random-named files to the private `backend\data\profile-images\` directory, and stores only each generated key and MIME type in SQLite. The directory is not statically served; photos are returned through authenticated profile endpoints with private/no-store response headers. `PROFILE_IMAGE_DIRECTORY` overrides the storage directory. Back up the database and image directory together, protect both as personal data, and do not commit or publish their contents.

This is profile-photo storage only. Aadhaar, PAN, bank, and other KYC document uploads are not configured, accepted, or stored.

## Environment and production safety

Backend settings are documented in [`backend/.env.example`](backend/.env.example); frontend build/development settings are in [`finmantri-pwa/.env.example`](finmantri-pwa/.env.example). Keep real values in the deployment platform's secret/environment manager, never in source control or issue output.

| Setting | Purpose |
|---|---|
| `NODE_ENV` | Must be `production` for a production API. |
| `PORT` | Backend listen port; defaults to `3000`. |
| `DATABASE_PATH` | SQLite database path; defaults to `./data/finmantri.sqlite` from the backend working directory. |
| `PROFILE_IMAGE_DIRECTORY` | Private avatar directory; defaults to `./data/profile-images`. |
| `MEMBER1_AUTH_URL` | HTTPS Member 1 actor-resolution endpoint in deployed environments; loopback HTTP is allowed for development. Required for real authenticated API traffic. |
| `MEMBER1_AUDIT_URL` | HTTPS Member 1 audit endpoint in deployed environments; loopback HTTP is allowed for development. |
| `MEMBER1_AUDIT_TOKEN` | Optional service token for the audit endpoint; keep secret. It is separate from the user's bearer token. |
| `MEMBER1_REQUEST_TIMEOUT_MS` | Timeout for Member 1 requests; defaults to `5000`. |
| `ENABLE_LOCAL_PROFILE_DEMO` | Development-only profile identities when Member 1 auth is absent. Disable explicitly outside local development; production mode does not enable this fallback. |
| `PUBLIC_APP_BASE_URL` | Optional public origin used when constructing partner share URLs. |
| `LEAD_STATUS_SET` | Optional lead-status configuration. No status set is assumed by default; an owner must select an approved option. |
| `VITE_API_BASE_URL` | PWA API prefix, default `/api/v1`; set at frontend build time. |
| `VITE_API_PROXY_TARGET` | Vite development proxy target, default `http://127.0.0.1:3000`; this is not a production proxy. |

The frontend authentication module is currently mock-backed. Before a production launch, integrate it with the real Member 1 authentication flow so the PWA sends valid bearer tokens. The backend expects the configured Member 1 actor endpoint to resolve the incoming bearer token and return an actor with an ID and roles. For audited operations, configure the separate audit endpoint; missing/unavailable required services fail explicitly rather than silently accepting the operation.

Do not expose the backend publicly with the local profile demo enabled. Terminate TLS at a trusted platform/reverse proxy, set `NODE_ENV=production`, use a durable writable volume for SQLite and profile images, restrict access to that volume, and establish backups/retention. The API does not include production CORS middleware. For cross-origin hosting, configure an appropriate trusted edge/reverse proxy or deliberately implement and review a CORS policy; do not assume the Vite development proxy is present in production. A same-origin reverse proxy can route the frontend's `/api` requests to the API.

Feature gates default off for referral rewards, commission rules, TDS, payouts, payout providers, CIBIL and KYC. Enabling a flag alone does not create missing policies or vendor adapters; no real CIBIL/KYC vendor calls or payout transfers are implemented. The EMI calculator is enabled by default; other calculator implementations are disabled by default. Keep these controls off until an owner-approved policy, implementation and integration are in place.

## Build and publish

Build both workspaces from the repository root:

```powershell
npm ci
npm run typecheck
npm test
npm run build
```

The PWA's static files are written to `finmantri-pwa\dist\`; the compiled API is written to `backend\dist\`. `npm run start:backend` starts the compiled API. The backend also needs its runtime migrations and proposal seed data (`backend\migrations\` and `backend\data\proposals\`) and writable persistent storage for the SQLite file and profile images.

No Dockerfile, host-specific deployment manifest, or CI/CD publishing workflow is tracked in this repository. A push to GitHub therefore does not itself publish the application. For a manual platform deployment:

1. Build and test using the commands above.
2. Publish `finmantri-pwa\dist\` to a static host configured to serve `index.html` for client-side application routes.
3. Run the backend as a Node 22 service with `npm run start:backend` after build; provide the backend environment settings and persistent storage.
4. Route the frontend's `/api` requests to the backend using a same-origin reverse proxy, or set `VITE_API_BASE_URL` to the intended API prefix before building and arrange an explicit trusted cross-origin policy at the edge.
5. Configure real Member 1 auth/audit endpoints and frontend authentication, verify health/profile flows, and only then promote the deployment.

These are platform-neutral deployment steps, not an already-configured hosting pipeline. Select the hosting provider, domain, TLS, scaling, backups, secrets manager and release/rollback procedure separately. Do not deploy the local demo identity, example environment values, runtime SQLite file, or private images as application assets.

## Current integration status

- Customer and Finpartner profile basic/address fields and profile photos are persisted by the API and tested. Their actor-scoped profile records are separate.
- The PWA's OTP/password authentication and many non-profile features remain mock-backed. Lead, referral, callback, and public partner website UI flows should not be treated as production-integrated merely because related API routes exist.
- The backend contains Member 1 auth/audit HTTP integration seams, not Member 1's auth/session/users/audit-core implementation. Real endpoint URLs and credentials are deployment-owned and must be configured securely.
- Lead creation/status features require an owner-selected status proposal. See [`backend/docs/MEMBER2_REPORT.md`](backend/docs/MEMBER2_REPORT.md) and [`DECISIONS_LOG.md`](DECISIONS_LOG.md) for implementation scope and open decisions.
- Referral rewards, commission rules, TDS, payouts/provider, CIBIL and KYC are gated and/or unimplemented as described above. No production money movement or credit/KYC vendor integration is claimed.
- API route definitions and draft request/response shapes are in [`backend/openapi/member2.yaml`](backend/openapi/member2.yaml).
