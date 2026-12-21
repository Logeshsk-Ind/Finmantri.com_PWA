# Member 2 Backend Report

## Delivered

- Consolidated the Node 22 / TypeScript / Express backend using SQLite (`better-sqlite3`) and Zod into the `backend/` workspace of this repository, alongside the PWA in `finmantri-pwa/`. The backend source repository is only a reference; the active implementation is here.
- Added shared route/context/error, validation, pagination, date-range, and integer-money helpers; typed Member 1 actor/audit interfaces; and feature gates for vendor and money-rule workflows.
- Added migrations `004_member2_core.sql`, `005_member2_indexes.sql`, and `006_customer_profiles.sql`, repeatable catalogue/content proposal seeding, `.env.example`, package scripts, OpenAPI draft, and mock responses.
- Added lead creation endpoints for customer loan/insurance and partner manual/callback submissions; partner lead listing, counts and tracking; customer/partner ownership and consent checks; configurable status history; CMS, current scheme and upcoming webinar reads; and partner referral attribution.
- Added an immutable integer-paise double-entry wallet ledger, balance reads, deduplicated withdrawal requests, one-open-withdrawal database constraint, and admin approval without a payout call.
- Added the EMI-only server calculator using fixed-point integer arithmetic and paise-truncated output. Other formulas and vendor operations are not implemented.
- Added environment-configured Member 1 actor resolution and audit-event HTTP clients. Auth forwards only the incoming bearer token to the configured HTTPS actor endpoint (loopback HTTP is allowed for development); audit uses a separately configured optional service token over the same secure transport. Both calls have timeouts, validate/sanitize outcomes, and fail explicitly when unavailable; error logging never prints exception or request data. Mutating operations send audit intent before their database write so unavailable audit APIs fail closed.
- Added a Vite API base path and dev proxy for `/api`, `/p`, and `/health`. Existing non-profile frontend API modules remain mock-backed; the existing customer profile UI now reads and saves through the backend without redesign.
- Added authenticated customer profile reads and basic/address updates backed by the `customer_profiles` SQLite table. Profile values are fetched on page load and reflected in the Home greeting and profile summary instead of relying on the in-memory Ravi defaults.
- Added authenticated partner profile reads and basic/address updates backed by the existing `partner_profiles` table, extended by migration `007_partner_profiles.sql`. Fields include mobile, occupation, experience, and communication address; actor-scoped queries keep customer and partner records separate.
- Added profile-photo-only endpoints for customers and partners: JPEG/PNG, 2 MiB maximum, server-checked MIME/signature, private `data/profile-images/` storage with random filenames, and only generated filename/MIME references in the respective profile tables. Avatars are served through authenticated routes with private no-store headers.
- Added loopback-only development profile identities for role-specific mock tokens when Member 1 auth is absent; this is development-only, binds the API to `127.0.0.1`, and can be disabled with `ENABLE_LOCAL_PROFILE_DEMO=false`. Production continues to require Member 1 auth.
- Disabled the mock KYC upload UI because no secure provider/storage integration exists. Aadhaar/PAN/bank documents are not accepted or persisted.

## Configuration and operation

- From the repository root, copy `backend/.env.example` to `backend/.env` and set `MEMBER1_AUTH_URL` and `MEMBER1_AUDIT_URL` to Member 1 endpoints. The actor endpoint must accept `GET` with `Authorization: Bearer <user-token>` and return `{"actor":{"id":"...","roles":["..."]}}`; `401`/`403` means unauthenticated. The audit endpoint must accept `POST` JSON matching `AuditEvent` and return a 2xx response. `MEMBER1_AUDIT_TOKEN` is an optional service bearer token, separate from the user's token. The actor endpoint is required for authenticated flows; the audit endpoint is required for operations that emit audit events. Missing or unavailable services return explicit 503 errors.
- `ENABLE_REFERRAL_REWARDS`, `ENABLE_COMMISSION_RULES`, `ENABLE_TDS`, `ENABLE_PAYOUTS`, `ENABLE_PAYOUT_PROVIDER`, `ENABLE_CIBIL`, and `ENABLE_KYC` all default to `false`. Rule-based features also require their corresponding policy/rule ID. CIBIL, KYC, and payout-provider adapters are not implemented, so they remain not configured even if their flags are turned on; no vendor calls are made. Commission ledger posting checks its gate. Withdrawal creation and approval check the payout gate; approval only changes the local request state.
- `ENABLE_EMI_CALCULATOR` defaults to `true`; `ENABLE_OTHER_CALCULATORS` defaults to `false`. Disabled or unconfigured features use the shared `FEATURE_NOT_ENABLED` and `FEATURE_NOT_CONFIGURED` error codes.
- Lead statuses are not active until an owner selects a proposal. `GET /api/v1/admin/lead-status-options` reports the two choices, and `PUT /api/v1/admin/lead-status-set` selects one. Until selected, lead creation/status operations return `LEAD_STATUS_UNCONFIGURED`.
- From the repository root, run `npm install`, `npm run migrate`, and `npm run seed`; `npm run dev` starts both workspaces. The server also applies migrations and seeds on startup. `npm run start:backend` runs the compiled API.
- The default SQLite profile database is `backend\data\finmantri.sqlite`; customer and partner rows are in `customer_profiles` and `partner_profiles`, respectively. Profile photos are private files in `backend\data\profile-images\`. `DATABASE_PATH` and `PROFILE_IMAGE_DIRECTORY` override these paths. Inspect the database locally with DB Browser for SQLite or the commands in the root README; do not share unredacted profile output or photos.
- Member 1 auth/session/users/audit-core are not recreated. Outside the documented local-development profile identity, the typed actor context is populated only from the configured Member 1 API; the audit client forwards events without storing auth/audit credentials in this repository.

## Wallet ledger design

Each ledger transaction has a unique reference and two equal integer-paise entries. Balances are derived from credits less debits; no commission-rate, TDS, or external payout calculation is present.

| Operation | Debit account | Credit account |
|---|---|---|
| Pending commission posting | `commission_expense` | partner `pending_commission` |
| Commission confirmation | partner `pending_commission` | partner `confirmed_balance` |
| Clawback | partner `confirmed_balance` | `clawback_recovery` |
| Withdrawal request | partner `confirmed_balance` | partner `withdrawal_hold` |

Withdrawal approvals change request state only. The payout provider is not selected, and no transfer is sent.

## Owner decisions still required

**Decisions implemented:** keep the existing three-/four-status proposals configurable and require explicit selection; keep referral rewards, commission/TDS rules, payouts, CIBIL, KYC, and payout-provider actions disabled until approved configuration and adapters exist; use environment-configured Member 1 actor/audit APIs; use `/api/v1` as the PWA API base; persist customer and partner profile fields and avatars; keep KYC document submission unavailable without a secure provider/storage design.

| Question | Proposed answer |
|---|---|
| Active lead-status set? | Owner still needs to choose one of the seeded proposals; no status set is assumed active by default. |
| Referral reward formula and eligibility? | Owner approval and a configured policy ID are still required; no reward amount or lifetime override is assumed. |
| Commission rules/rates by product? | Owner approval and a configured rules ID are still required; commission posting remains gated. |
| TDS treatment? | CA confirmation of applicability and section plus a policy ID are still required; no TDS calculation is implemented. |
| Payout provider and release process? | Provider selection, secure adapter, and approval policy remain pending; no external transfer is sent. |
| CIBIL vendor and consent/result contract? | Vendor contract and adapter remain pending; CIBIL pulls are not implemented. |
| KYC provider and upload/verification design? | Secure provider and data-handling design remain pending; KYC verification is not implemented. |
| EMI source formula? | The referenced `00_PROJECT_CONTEXT.md` was not present. The calculator uses standard amortizing EMI with an explicit annual rate in basis points; verify against the project formula before production use. |
| Member 1 endpoint URLs and deployment credentials? | Set deployment-owned URLs/tokens in `backend/.env`; this repository contains no real endpoint URLs or secrets. |

## Verification

- Node `v22.24.0`; root `npm run migrate`, `npm run seed`, `npm run typecheck`, `npm test`, and `npm run build` passed after profile changes.
- Frontend and backend suites passed (27 tests total: 7 frontend and 20 backend). Profile cases verify persistent customer and partner basic/address updates, avatar-only private storage and authenticated retrieval, invalid/oversized image rejection, actor-role separation, and the development-auth boundary.
- Production build passed; Vite reported the existing large JavaScript chunk advisory (>500 kB).
- HTTP smoke checks returned `{"data":{"status":"ok"}}` from `/health`; product listing and seeded category endpoints responded successfully. Tests exercise authenticated role resolution and sanitized audit requests with mocked Member 1 HTTP responses, and confirm lead writes fail closed when audit is unavailable.
- Live smoke checks passed against the backend at `http://127.0.0.1:3001` and the PWA dev server at `http://127.0.0.1:5174`: health, product categories through the direct API and Vite proxy, and the authenticated profile response shape.
- `npm audit --omit=dev` reports three high-severity advisories through the existing `react-router-dom` 6.26.2 dependency. It was left unchanged to avoid an unrequested frontend dependency change.
