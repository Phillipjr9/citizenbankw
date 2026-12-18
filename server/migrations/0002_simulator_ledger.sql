-- Durable journal for newly posted application-simulator activity.
-- This migration does not import existing JSON state and does not enable real payments.
BEGIN;

CREATE TABLE IF NOT EXISTS simulator_ledger_transactions (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('deposit','withdrawal','transfer','adjustment','payment')),
  effective_at timestamptz NOT NULL,
  description text NOT NULL DEFAULT '',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS simulator_ledger_entries (
  transaction_id text NOT NULL REFERENCES simulator_ledger_transactions(id) ON DELETE RESTRICT,
  line_number integer NOT NULL CHECK (line_number > 0),
  account_id text NOT NULL,
  amount_minor bigint NOT NULL CHECK (amount_minor <> 0),
  PRIMARY KEY (transaction_id, line_number)
);
CREATE INDEX IF NOT EXISTS simulator_ledger_entries_account_idx
  ON simulator_ledger_entries(account_id, transaction_id);
CREATE INDEX IF NOT EXISTS simulator_ledger_transactions_effective_idx
  ON simulator_ledger_transactions(effective_at DESC);

CREATE OR REPLACE FUNCTION citizens_assert_simulator_ledger_balanced() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  tx_id text;
  line_count bigint;
  net_amount numeric;
BEGIN
  IF TG_TABLE_NAME = 'simulator_ledger_transactions' THEN
    tx_id := NEW.id;
  ELSE
    tx_id := COALESCE(NEW.transaction_id, OLD.transaction_id);
  END IF;
  SELECT count(*), COALESCE(sum(amount_minor), 0)
    INTO line_count, net_amount
    FROM simulator_ledger_entries WHERE transaction_id = tx_id;
  IF line_count < 2 OR net_amount <> 0 THEN
    RAISE EXCEPTION 'Simulator ledger transaction % must contain at least two entries balanced to zero', tx_id
      USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS simulator_ledger_transaction_balanced ON simulator_ledger_transactions;
CREATE CONSTRAINT TRIGGER simulator_ledger_transaction_balanced
  AFTER INSERT OR UPDATE ON simulator_ledger_transactions
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
  EXECUTE FUNCTION citizens_assert_simulator_ledger_balanced();
DROP TRIGGER IF EXISTS simulator_ledger_entries_balanced ON simulator_ledger_entries;
CREATE CONSTRAINT TRIGGER simulator_ledger_entries_balanced
  AFTER INSERT OR UPDATE OR DELETE ON simulator_ledger_entries
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
  EXECUTE FUNCTION citizens_assert_simulator_ledger_balanced();

REVOKE ALL ON simulator_ledger_transactions, simulator_ledger_entries FROM PUBLIC;
INSERT INTO schema_migrations(version) VALUES ('0002_simulator_ledger')
ON CONFLICT (version) DO NOTHING;

COMMIT;
