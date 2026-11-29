/*
# Open products SELECT to all authenticated users

1. Security changes
   - Replaces `products_select_entitled_or_admin` with `products_select_all_or_admin`.
     Previously only users with an active entitlement (or admins) could see products.
     Now any signed-in user can see all active products so free accounts can browse
     available training plans and click through to purchase on incendocoaching.com.
   - Admins still see all products (active and inactive) via `is_admin()`.
   - Training sessions and training weeks remain entitlement-gated — only users
     who have redeemed a code for a specific plan can see its weekly sessions.

2. Important notes
   1. This does NOT expose PDF storage paths or any sensitive data — the PDF
      itself is still gated by the entitlement-scoped storage policy.
   2. Write policies (products_admin_write) are unchanged — admin only.
   3. Idempotent: policy is dropped before recreate.
*/

DROP POLICY IF EXISTS "products_select_entitled_or_admin" ON public.products;
DROP POLICY IF EXISTS "products_select_all_or_admin" ON public.products;

CREATE POLICY "products_select_all_or_admin"
  ON public.products FOR SELECT TO authenticated
  USING (public.is_admin() OR is_active = true);
