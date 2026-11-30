/*
# Make the plan library viewable without an account

1. Plain-English explanation
   /plans and /plans/:productId are now reachable by a logged-out visitor
   (frontend routing change, mirroring /learn and /ask-henri), but the
   products table had never been opened up to anon at either gate Postgres
   checks: no table-level GRANT, and the existing RLS policy
   (products_select_all_or_admin, from migration 0020) only covers
   `authenticated`. Without this, a logged-out visitor would hit
   "permission denied for table products" and see an empty plan library.

2. Security changes
   - Adds `GRANT SELECT ON public.products TO anon`.
   - Replaces products_select_all_or_admin with a version that also
     covers `anon`, using the exact same USING clause (is_admin() is
     already false for anon, since it checks auth.uid() against profiles,
     so this only ever exposes active, non-archived products — identical
     to what authenticated non-admin members can already see).
   - No other table's grants or policies change. Purchasing, redeeming a
     code, and activating a plan all still require auth.uid() deep inside
     their own RPCs/edge functions (grant_question_credits-style), and the
     frontend already routes a logged-out visitor to sign up before any
     of those are attempted.

3. Notes
   1. Idempotent: DROP POLICY IF EXISTS + CREATE POLICY, safe to re-run.
*/

GRANT SELECT ON public.products TO anon;

DROP POLICY IF EXISTS "products_select_all_or_admin" ON public.products;
CREATE POLICY "products_select_all_or_admin" ON public.products
  FOR SELECT TO anon, authenticated
  USING (is_admin() OR (is_active = true AND archived_at IS NULL));
