/*
# Restore full service_role privileges on every table

1. Plain-English explanation
   Supabase's edge functions use the `service_role` key specifically so
   server-side code can bypass Row Level Security entirely. That bypass
   only works at the RLS layer — `service_role` still needs ordinary
   table-level GRANTs underneath, the same as any other Postgres role.
   A fresh Supabase project grants `service_role` full privileges on the
   `public` schema by default, but this project's migration history never
   restates that anywhere, and the checkout edge function has been
   failing with Postgres 42501 ("permission denied for table products",
   hint: "GRANT SELECT ON public.products TO service_role") when it
   tries to read `products` using its service-role connection — proving
   `service_role` does not currently have it.

2. Security changes
   None that widen anything beyond what Supabase grants by default on a
   new project. `service_role` is only ever used by trusted server-side
   code (edge functions), never exposed to a browser, so granting it full
   access to every table and sequence in `public` restores the intended,
   expected baseline rather than introducing a new capability.

3. Notes
   1. This does not touch `anon` or `authenticated` privileges at all.
   2. Also grants USAGE on the schema and ALL on sequences, since an
      insert into a table with a serial/identity column needs sequence
      privileges too, and the same gap could affect any of them.
*/

GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;
