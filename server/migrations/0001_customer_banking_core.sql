-- Citizens customer-banking schema foundation (PostgreSQL / Neon)
-- Apply once to the intended Neon database using an owner/migration role.
-- This migration creates EMPTY tables only; it imports no customer or ledger data.
-- Keep the Neon connection string server-side. Do not expose it to browser code.

BEGIN;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL,
  email text NOT NULL,
  full_name text NOT NULL,
  phone text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','locked','closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS customers_username_lower_key ON customers(lower(username));
CREATE UNIQUE INDEX IF NOT EXISTS customers_email_lower_key ON customers(lower(email));

-- Credential hashes only. Passwords and recovery codes must never be stored in plaintext.
CREATE TABLE IF NOT EXISTS customer_credentials (
  customer_id uuid PRIMARY KEY REFERENCES customers(id) ON DELETE CASCADE,
  password_hash text NOT NULL,
  password_changed_at timestamptz NOT NULL DEFAULT now(),
  failed_attempts integer NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  locked_until timestamptz,
  mfa_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customer_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  user_agent text,
  ip inet,
  CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS customer_sessions_customer_idx ON customer_sessions(customer_id, expires_at DESC);

CREATE TABLE IF NOT EXISTS bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  account_number_last4 char(4) NOT NULL,
  account_type text NOT NULL CHECK (account_type IN ('checking','savings','money_market','certificate','loan','credit')),
  display_name text NOT NULL,
  currency char(3) NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('pending','open','frozen','closed')),
  opened_at date NOT NULL DEFAULT CURRENT_DATE,
  closed_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bank_accounts_last4_digits CHECK (account_number_last4 ~ '^[0-9]{4}$'),
  CHECK ((status = 'closed') = (closed_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS bank_accounts_customer_idx ON bank_accounts(customer_id, status);

-- Ledger transactions are recorded once and have two or more balanced entries.
-- Monetary amounts are integer minor units (cents); never use floating point.
CREATE TABLE IF NOT EXISTS ledger_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind IN ('deposit','withdrawal','transfer','payment','fee','interest','adjustment','reversal')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','posted','reversed','rejected')),
  description text NOT NULL,
  initiated_by uuid REFERENCES customers(id) ON DELETE SET NULL,
  idempotency_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  posted_at timestamptz,
  reversed_transaction_id uuid REFERENCES ledger_transactions(id) ON DELETE RESTRICT,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  CHECK ((status = 'posted') = (posted_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS ledger_transactions_created_idx ON ledger_transactions(created_at DESC);

CREATE TABLE IF NOT EXISTS ledger_entries (
  id bigserial PRIMARY KEY,
  transaction_id uuid NOT NULL REFERENCES ledger_transactions(id) ON DELETE RESTRICT,
  account_id uuid NOT NULL REFERENCES bank_accounts(id) ON DELETE RESTRICT,
  amount_minor bigint NOT NULL CHECK (amount_minor <> 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (transaction_id, account_id)
);
CREATE INDEX IF NOT EXISTS ledger_entries_account_idx ON ledger_entries(account_id, created_at DESC);

-- A posted journal must balance to zero and contain at least two account lines.
-- Deferred checks permit all lines to be inserted before commit in one DB transaction.
CREATE OR REPLACE FUNCTION citizens_assert_posted_ledger_balanced() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  tx_id uuid;
  tx_status text;
  line_count bigint;
  net_amount numeric;
BEGIN
  tx_id := CASE WHEN TG_TABLE_NAME = 'ledger_transactions' THEN NEW.id ELSE COALESCE(NEW.transaction_id, OLD.transaction_id) END;
  SELECT status INTO tx_status FROM ledger_transactions WHERE id = tx_id;
  IF tx_status = 'posted' THEN
    SELECT count(*), COALESCE(sum(amount_minor), 0) INTO line_count, net_amount
      FROM ledger_entries WHERE transaction_id = tx_id;
    IF line_count < 2 OR net_amount <> 0 THEN
      RAISE EXCEPTION 'Posted ledger transaction % must have two or more entries and balance to zero', tx_id
        USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NULL;
END;
$$;
DROP TRIGGER IF EXISTS ledger_transactions_balanced_on_post ON ledger_transactions;
CREATE CONSTRAINT TRIGGER ledger_transactions_balanced_on_post
  AFTER INSERT OR UPDATE ON ledger_transactions
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
  EXECUTE FUNCTION citizens_assert_posted_ledger_balanced();
DROP TRIGGER IF EXISTS ledger_entries_balanced_on_change ON ledger_entries;
CREATE CONSTRAINT TRIGGER ledger_entries_balanced_on_change
  AFTER INSERT OR UPDATE OR DELETE ON ledger_entries
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
  EXECUTE FUNCTION citizens_assert_posted_ledger_balanced();

CREATE TABLE IF NOT EXISTS customer_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  subject text NOT NULL,
  body text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('inbound','outbound')),
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread','read','replied','closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
CREATE INDEX IF NOT EXISTS customer_messages_customer_idx ON customer_messages(customer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS audit_events (
  id bigserial PRIMARY KEY,
  actor_customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  actor_type text NOT NULL CHECK (actor_type IN ('customer','staff','system')),
  action text NOT NULL,
  target_type text,
  target_id text,
  outcome text NOT NULL CHECK (outcome IN ('success','denied','failed')),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  request_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS audit_events_occurred_idx ON audit_events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_events_target_idx ON audit_events(target_type, target_id, occurred_at DESC);

-- No client roles receive direct access. App access must be mediated by a server API
-- with per-customer authorization. Review Neon role setup before granting app access.
REVOKE ALL ON customers, customer_credentials, customer_sessions, bank_accounts,
  ledger_transactions, ledger_entries, customer_messages, audit_events FROM PUBLIC;

INSERT INTO schema_migrations(version) VALUES ('0001_customer_banking_core')
ON CONFLICT (version) DO NOTHING;

COMMIT;
