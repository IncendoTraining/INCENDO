/*
# Add branding content row and logo storage bucket

1. New content row
   - Seeds a `branding` key into `public.content` with `{"logo_url": null}`. The
     admin uploads a logo image to the `branding-assets` storage bucket and the
     public URL is stored here so every page can render it.

2. New storage bucket
   - `branding-assets` (public) for logo uploads. Public is appropriate because a
     logo is a brand asset meant to be visible on every page including the
     pre-login landing page.

3. Storage policies
   - SELECT (read): public — anyone can view the logo (anon + authenticated).
   - INSERT/UPDATE/DELETE (write): admin only, via `public.is_admin()`.

4. Important notes
   1. The bucket is public so the logo loads without a signed URL.
   2. Admin-only writes keep non-admins from replacing the logo.
   3. Idempotent: the content row uses ON CONFLICT DO NOTHING; policies are
      dropped before recreate.
*/

INSERT INTO public.content (key, value)
VALUES ('branding', '{"logo_url": null}'::jsonb)
ON CONFLICT (key) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('branding-assets', 'branding-assets', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "branding_public_read" ON storage.objects;
CREATE POLICY "branding_public_read"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'branding-assets');

DROP POLICY IF EXISTS "branding_admin_write" ON storage.objects;
CREATE POLICY "branding_admin_write"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'branding-assets' AND public.is_admin());

DROP POLICY IF EXISTS "branding_admin_update" ON storage.objects;
CREATE POLICY "branding_admin_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'branding-assets' AND public.is_admin())
WITH CHECK (bucket_id = 'branding-assets' AND public.is_admin());

DROP POLICY IF EXISTS "branding_admin_delete" ON storage.objects;
CREATE POLICY "branding_admin_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'branding-assets' AND public.is_admin());
