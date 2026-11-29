/*
# Reset training plan library and add free-plan access

1. Retire old programmes (non-destructive)
- Products "INCENDO Olympic Distance Plan" and "IRONMAN 70.3 Durban — 30-Week Beginner Training Plan"
  are marked `is_active = false` and given an `archived_at` timestamp. No rows are deleted.
- Access codes for archived products are revoked.
- Entitlements for archived products are deactivated with reason "Plan retired".

2. Modified table `products` (new columns for future plans)
- `slug` (text, unique) stable identifier
- `category` (text) e.g. "Beginner Triathlon"
- `level` (text) e.g. "Beginner"
- `access_type` (text, 'free' | 'paid', default 'paid')
- `price_cents` (integer, default 0)
- `cover_image_url` (text)
- `disciplines` (text[]) e.g. Swim, Bike, Run, Recovery
- `guidance` (jsonb) effort guide, safety, nutrition, completion copy, disclaimer
- `archived_at` (timestamptz) set when a programme is retired

3. Security
- New helper `has_plan_access(text)` (SECURITY DEFINER): true for admins, or when the
  product is active, not archived, and either free or covered by an active entitlement.
- Plan weeks, sessions, the private PDF guide bucket, and plan activations now use it, so
  archived plans are inaccessible to members, and free plans are open to every signed-in member.
- Products are only visible to members when active and not archived.

4. Notes
- `entitlements.source` additionally allows 'free'.
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='slug') THEN
    ALTER TABLE products ADD COLUMN slug text UNIQUE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='category') THEN
    ALTER TABLE products ADD COLUMN category text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='level') THEN
    ALTER TABLE products ADD COLUMN level text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='access_type') THEN
    ALTER TABLE products ADD COLUMN access_type text NOT NULL DEFAULT 'paid' CHECK (access_type IN ('free','paid'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='price_cents') THEN
    ALTER TABLE products ADD COLUMN price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='cover_image_url') THEN
    ALTER TABLE products ADD COLUMN cover_image_url text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='disciplines') THEN
    ALTER TABLE products ADD COLUMN disciplines text[] NOT NULL DEFAULT '{}';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='guidance') THEN
    ALTER TABLE products ADD COLUMN guidance jsonb NOT NULL DEFAULT '{}'::jsonb;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='archived_at') THEN
    ALTER TABLE products ADD COLUMN archived_at timestamptz;
  END IF;
END $$;

ALTER TABLE entitlements DROP CONSTRAINT IF EXISTS entitlements_source_check;
ALTER TABLE entitlements ADD CONSTRAINT entitlements_source_check
  CHECK (source = ANY (ARRAY['code','manual','purchase','free']));

UPDATE products SET is_active = false, archived_at = COALESCE(archived_at, now()), updated_at = now()
WHERE name IN ('INCENDO Olympic Distance Plan', 'IRONMAN 70.3 Durban — 30-Week Beginner Training Plan');

UPDATE access_codes SET is_revoked = true
WHERE product_id IN (SELECT id FROM products WHERE archived_at IS NOT NULL) AND is_revoked = false;

UPDATE entitlements SET is_active = false, revoked_at = COALESCE(revoked_at, now()), revoked_reason = COALESCE(revoked_reason, 'Plan retired')
WHERE product_id IN (SELECT id FROM products WHERE archived_at IS NOT NULL) AND is_active = true;

CREATE OR REPLACE FUNCTION public.has_plan_access(p_product_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_admin() OR EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id::text = p_product_id
      AND p.is_active = true
      AND p.archived_at IS NULL
      AND (
        p.access_type = 'free'
        OR EXISTS (
          SELECT 1 FROM public.entitlements e
          WHERE e.product_id = p.id AND e.user_id = auth.uid() AND e.is_active = true
            AND (e.expires_at IS NULL OR e.expires_at > now())
        )
      )
  );
$$;

REVOKE EXECUTE ON FUNCTION public.has_plan_access(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_plan_access(text) TO authenticated;

DROP POLICY IF EXISTS "products_select_all_or_admin" ON products;
CREATE POLICY "products_select_all_or_admin" ON products FOR SELECT TO authenticated
USING (is_admin() OR (is_active = true AND archived_at IS NULL));

DROP POLICY IF EXISTS "training_weeks_select_entitled_or_admin" ON training_weeks;
CREATE POLICY "training_weeks_select_entitled_or_admin" ON training_weeks FOR SELECT TO authenticated
USING (has_plan_access(product_id::text));

DROP POLICY IF EXISTS "training_sessions_select_entitled_or_admin" ON training_sessions;
CREATE POLICY "training_sessions_select_entitled_or_admin" ON training_sessions FOR SELECT TO authenticated
USING (has_plan_access(product_id::text));

DROP POLICY IF EXISTS "activations_insert_own" ON plan_activations;
CREATE POLICY "activations_insert_own" ON plan_activations FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND has_plan_access(product_id::text));

DROP POLICY IF EXISTS "activations_update_own" ON plan_activations;
CREATE POLICY "activations_update_own" ON plan_activations FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id AND has_plan_access(product_id::text));

DROP POLICY IF EXISTS "pdfs_entitled_read" ON storage.objects;
CREATE POLICY "pdfs_entitled_read" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'training-pdfs' AND has_plan_access((storage.foldername(name))[1]));
