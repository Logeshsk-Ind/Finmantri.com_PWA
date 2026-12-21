# Member 2 Backend Plan

## Scope and constraints

The backend implementation is maintained in the `backend/` workspace of the Finmantri repository, alongside the PWA in `finmantri-pwa/`. The supplied `00_PROJECT_CONTEXT.md` was not present when this implementation was planned, so the explicit requirements in the Member 2 brief and latest task were used as authoritative.

Use Node 22, TypeScript, Express, SQLite with `better-sqlite3`, and Zod. Do not implement authentication, OTP, passwords, sessions, users, the audit-log core, or changes to migrations 001-003. Add typed Member 1 interface stubs where the shared interfaces are absent. Keep money in integer paise, avoid floating-point money paths, truncate monetary output to two decimal places, use UTC ISO timestamps, and make all external/vendor actions interfaces or explicit pending states only.

## Implementation sequence

1. **Foundation and migrations**
   - Initialize the folder as a git repository and establish the package scripts (`typecheck`, `test`) and TypeScript/Express structure.
   - Add shared `defineRoute`, request context, error envelope, validation, pagination, and audit-client abstractions.
   - Add `.env.example` with empty values and configuration flags with the defaults described below.
   - Add migration `004_member2_core.sql` for Member 2 business tables and `005_member2_indexes.sql` for supporting indexes/constraints. Do not modify migrations 001-003.
   - Include proposal data/seed behavior so content and product catalogue values can be updated without code releases.

2. **Business routes**
   - Implement lead creation/listing, configurable status transitions and history, partner dashboard counts, tracking codes and `/p/:code` resolution, consent checks, and ownership checks.
   - Implement customer/partner referrals and customer, partner, public, product, training, and calculator routes.
   - Implement wallet double-entry postings, balance derivation, a single open withdrawal per partner, idempotent/deduplicated withdrawal requests, and admin approval with a placeholder payout state.
   - Provide EMI only; keep non-EMI formulas disabled. Keep CIBIL pending without a vendor and KYC, SMS, lender APIs, payout-provider calls, commission rules, and TDS out of scope.

3. **Contract, tests, and report**
   - Add OpenAPI and mock/proposal updates for leads and products, including the two proposed status sets and outstanding owner decisions.
   - Test ledger netting, tracking-code collision resistance, withdrawal deduplication/open-request constraints, status history, UTC/date filtering, and the absence of floating-point money types/paths.
   - Run `npm install`, `npm run typecheck`, and `npm test`; fix failures and document the implementation, decisions, open questions, and validation in `docs/MEMBER2_REPORT.md`.

## Configuration and pending decisions

- Lead status values are configurable data, not route constants. Seed a proposal requiring owner selection between **On Going / Completed / Rejected** and **In progress / Action required / Success / Paid / Rejected**; do not treat either option as approved.
- Commission rate/rules, TDS, payout provider, CIBIL vendor, KYC-before-first-payout, and referral reward model remain unconfirmed. Keep them unset/disabled and surface them as pending rather than inventing business policy.
- Referral rewards are controlled by a disabled-by-default flag; do not implement a 10% lifetime override.
- EMI is the only enabled calculator; all other calculator flags default off. Use integer inputs and deterministic decimal-string output with truncation to two fractional digits.
- The brief does not include `00_PROJECT_CONTEXT.md` or its EMI formula. Do not infer any additional calculator formulas beyond the explicit EMI-only requirement.

## Data and API design

- Business schema is isolated in migrations 004 and 005: catalogue/content, lead and status history, partner tracking/referral relationships, wallet accounts and immutable balanced ledger entries, and withdrawal requests.
- Every ledger posting is a balanced debit/credit pair in integer paise. A withdrawal moves funds through ledger entries; approval does not call an external payout service.
- Validate request bodies and query parameters with Zod; return the shared error envelope; paginate list routes consistently; delegate audit events through a Member 1 audit interface stub.
- Enforce tenant/owner checks for partner/customer/lead access, explicit consent before creating customer-originated records, unique opaque tracking codes, date-window filtering for schemes, and upcoming-only webinar reads.
- Use deterministic test fixtures with fake personal data only. Do not add frontend files or real vendor credentials.
