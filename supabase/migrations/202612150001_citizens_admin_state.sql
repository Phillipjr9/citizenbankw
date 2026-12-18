-- Private application state for the admin API. The service-role key is server-only.
CREATE TABLE IF NOT EXISTS public.citizens_admin_state (
  id text PRIMARY KEY,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.citizens_admin_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.citizens_admin_state FROM anon, authenticated;
GRANT ALL ON TABLE public.citizens_admin_state TO service_role;
