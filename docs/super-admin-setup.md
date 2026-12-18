# Super-admin console setup

The `/admin` console is the Citizens-branded port of the Chase repository's administrative feature set: root and staff sign-in, role-scoped customer access, account and ledger operations, support messaging, dispute handling, audit chain verification, backups, settings, scheduled processing, and delegation of super-admin powers. Server-side authorization is enforced by the API; the browser UI is not the security boundary.

## Required environment configuration

Set these only in the server/deployment environment (never in `VITE_*` variables, client-side code, or committed files). For local development, copy `.env.example` to `.env`, fill in these values, then restart `npm run dev`. The dev API reads `.env` server-side:

- `CITIZENS_SUPER_ADMIN_USERNAME`: root operator username (4–32 letters, digits, dots, underscores, or hyphens).
- `CITIZENS_SUPER_ADMIN_PASSWORD`: a unique, strong root password.
- `ADMIN_SESSION_SECRET`: a separate random secret used to sign administrator sessions.

Generate a unique session secret with `openssl rand -hex 32`. If root credentials or the session secret are absent, root sign-in is disabled. There is no built-in or default root password. Rotating the root password or session secret invalidates existing administrator sign-in tokens; staff must sign in again. On Vercel, add all three variables in Project Settings → Environment Variables for Preview and Production, then redeploy the preview.

## Storage

`npm run dev` runs the UI and API together; during local development, the API uses a local JSON state file under `server/data/`. For durable hosted storage, configure the Supabase project URL as server-only `SUPABASE_URL` and its server-only `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY`), then apply `supabase/migrations/202612150001_citizens_admin_state.sql`. The service key must never be exposed to the browser. The API uses optimistic concurrency checks and returns an error rather than silently overwriting concurrent updates.

The Supabase SQL migration is provided but has **not** been applied to any project. No customer records were imported. Existing website login/dashboard screens are not connected to this administrator store; integrate and review identity mapping before treating them as a single customer system.

## Deployment and verification

Vercel routes `/api/*` to the serverless handler. Configure the three root secrets and durable storage variables in Vercel before enabling production access. Do not use local JSON storage for production or serverless deployments. Verify the production environment against a separate test database first, and run the admin authorization/ownership tests using an isolated local server before deployment.

This code is an administrative simulator and is not approved for real money movement, regulated production banking, or storage of real customer financial information without a security, compliance, and operational review.
