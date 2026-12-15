# Customer banking database foundation

This repository contains an **empty relational schema foundation**, not an operational core banking system. The migration creates no customers, credentials, account balances, or ledger entries. The selected rollout policy is **no backfill**: existing JSON-state records will not be imported. Customer sign-in and dashboard reads now use the existing authenticated server API and its application-state store; they are not yet sourced from these normalized tables, and the app is not connected to Citizens Bank core systems. New customer writes must not be switched to these tables until the application has a tested relational auth/account API and a safe cutover plan.

## Current deployed database behavior

The existing server store recognizes `DATABASE_URL` / `POSTGRES_URL` and persists its current application state as a JSON document in `citizens_admin_state`. That store continues to back customer/admin account records; migration 0002 additionally mirrors supported administrator-posted ledger adjustments and paired transfers into normalized journal tables in the same PostgreSQL transaction as the state save. Customer-side payment/deposit routes are not yet fully wired to the normalized journal. This is not a customer/account cutover: the normalized customer/account tables remain unused, no JSON customer data is imported, and the journal is not a payment rail or proof of settlement. Apply migrations 0001 and 0002 before running this mirrored journal path against Neon.

## Apply the schema

1. Confirm the Neon project and branch are the intended environment. Use a dedicated migration/owner role and a secure Neon SQL editor or a trusted migration runner.
2. Review `server/migrations/0001_customer_banking_core.sql` and `server/migrations/0002_simulator_ledger.sql` with the application/security owners. Migration 0002 creates a separate balanced journal for new application-simulator postings; it imports no customer data.
3. Apply the complete file in one transaction. It records `0001_customer_banking_core` in `schema_migrations` and can be safely re-run for the `IF NOT EXISTS` objects. You may run `DATABASE_URL='(securely supplied in your shell)' ALLOW_DB_MIGRATIONS=true npm run db:migrate`; do not put a real URL in chat or commit it. Prefer a local `.env` excluded from Git, then run `ALLOW_DB_MIGRATIONS=true npm run db:migrate`.
4. Verify tables and indexes exist, then keep the DB URL server-side only. Never put `DATABASE_URL` in a `VITE_*` variable or browser bundle.
5. Do not add customer rows or move existing data until data ownership, retention, access controls, backups, and migration/reconciliation procedures have been approved.

## Tables

- `customers`, `customer_credentials`, `customer_sessions`: identity and session foundations. The credential table expects a password hash only; it does not implement authentication by itself.
- `bank_accounts`: customer-linked accounts; only the last four digits are stored here.
- `ledger_transactions`, `ledger_entries`: journal model in integer cents. A deferred constraint rejects a posted transaction unless it has at least two entries and the entries sum to zero. This is not a payment rail or a balance authorization engine.
- `customer_messages`: secure-message storage foundation; no messaging workflow is wired to it yet.
- `audit_events`: event record foundation; retention, tamper-evidence, and restricted write path still require implementation.

No browser-facing database grants are created. API routes must authenticate the customer on the server and enforce ownership on every read and write; database setup alone does not provide that protection. Account actions must use an approved institution/payment provider, idempotency, fraud/limits controls, reconciliation, operational monitoring, and audited posting. A database row must never be presented as proof that a bank transaction settled.

## Remaining engineering work before using customer data

1. Decide the authoritative customer identity/onboarding source and stop using the current bundled profile/account data for authenticated screens.
2. Implement server-only customer APIs with secure session rotation/revocation, rate limiting, CSRF protection where applicable, MFA/recovery workflows, and per-customer/account authorization.
3. Migrate the existing application JSON store to normalized rows with a reviewed, tested export/import and rollback procedure; do not dual-write silently.
4. Add repository/transaction tests against a dedicated non-production Neon branch, including cross-customer access-denial and ledger-balance cases.
5. Add secure document storage and actual statement generation only when an approved source of record is connected.
6. Complete independent security, privacy, compliance, backup/restore, and operational review before production customer use.
