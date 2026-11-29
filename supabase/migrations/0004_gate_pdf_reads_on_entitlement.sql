/*
# Gate training plan PDF reads on an active entitlement

1. Security changes
   - Replaces the storage read policy `pdfs_authed_read` on `storage.objects`.
     Previously any signed-in user could read (and sign a URL for) every object in
     the private `training-pdfs` bucket, regardless of whether they had redeemed a
     code for that plan.
   - The new policy only serves an object when the first folder segment of the
     object path (which is the product id, written as `<product_id>/plan.pdf` by the
     admin upload screen) matches an active entitlement belonging to the caller.
   - Administrators keep full read access via `public.is_admin()`.

2. Important notes
   1. Admin uploads, updates and deletes are unaffected; only SELECT changes.
   2. `created_at`-style metadata listing of the bucket is governed by the same
      SELECT policy, so unentitled users no longer see other plans' object names.
   3. Idempotent: the policy is dropped before being recreated.
*/

DROP POLICY IF EXISTS "pdfs_authed_read" ON storage.objects;

CREATE POLICY "pdfs_entitled_read"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'training-pdfs'
  AND (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.entitlements e
      WHERE e.user_id = auth.uid()
        AND e.is_active = true
        AND e.product_id::text = (storage.foldername(name))[1]
    )
  )
);
