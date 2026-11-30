/*
# In-app delivery of personal video message files

Today a finished video message is only ever emailed by Henri outside the app
(the `video_requests` table has no file column at all — see migration 0037).
This adds a proper upload-by-admin / download-by-member flow inside the app
itself, so a member can save the finished video straight to their phone.

1. New columns on `public.video_requests`
   - `video_storage_path text` — the object path in the new private storage
     bucket once Henri uploads the finished file (`<request_id>/video.<ext>`).
   - `video_uploaded_at timestamptz` — stamped automatically the first time a
     path is set, by the trigger below. Lets the member UI show "ready to
     download" without a second manual field for the admin to fill in.

2. New private storage bucket: `client-videos`
   - Private (not public), matching the existing `training-pdfs` pattern,
     because these are paid, personal videos for one specific customer, not a
     public asset like a logo.
   - SELECT (read, and therefore signed-URL issuance): only the request's own
     `user_id` or an admin, matched via the first path segment (the request
     id) exactly like `training-pdfs`' entitlement-matched read policy from
     migration 0004.
   - INSERT/UPDATE/DELETE (write): admin only, via `public.is_admin()` —
     mirrors the `training-pdfs` admin-write policies from migration 0001.

3. Column-level GRANT
   - IMPORTANT (lesson from migration 0061): Postgres checks column-level
     GRANTs before RLS is ever evaluated. `video_requests` already has a
     narrowed `GRANT UPDATE (status, delivered_at)` from migration 0037, so an
     RLS policy alone would NOT be enough to let the admin UPDATE these two
     new columns — the write would fail at the grant layer with a generic
     "permission denied" error, exactly as happened with Ask Henri answers.
     This migration extends the grant up front so that mistake isn't repeated.
   - Members only ever need to SELECT these columns (to know the video is
     ready and to request a signed URL for it); they do not UPDATE this table
     at all today, so no member-facing grant change is needed.

4. Trigger: stamp `video_uploaded_at`
   - `set_video_uploaded_at()` sets `video_uploaded_at = now()` the first time
     `video_storage_path` is set on a row (mirrors `set_enquiry_answered_at()`
     from migration 0060).

5. Important notes
   1. Idempotent: bucket insert uses ON CONFLICT DO NOTHING; policies and
      trigger are dropped before recreate.
   2. No RLS policy changes are needed on the `video_requests` table itself —
      members already read their own rows and admins already read/update all
      rows (migration 0037); this migration only adds columns, a grant, a
      trigger, and the new storage bucket + its own policies.
*/

ALTER TABLE public.video_requests
  ADD COLUMN IF NOT EXISTS video_storage_path text,
  ADD COLUMN IF NOT EXISTS video_uploaded_at timestamptz;

-- ---------- column-level grant (see note 3 above) ----------
GRANT UPDATE (status, delivered_at, video_storage_path, video_uploaded_at)
  ON public.video_requests TO authenticated;

-- ---------- stamp video_uploaded_at on first upload ----------
CREATE OR REPLACE FUNCTION public.set_video_uploaded_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.video_storage_path IS NOT NULL AND OLD.video_storage_path IS NULL THEN
    NEW.video_uploaded_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_video_set_uploaded_at ON public.video_requests;
CREATE TRIGGER trg_video_set_uploaded_at
  BEFORE UPDATE ON public.video_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_video_uploaded_at();

-- ---------- private storage bucket for finished video files ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('client-videos', 'client-videos', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "videos_owner_or_admin_read" ON storage.objects;
CREATE POLICY "videos_owner_or_admin_read"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'client-videos'
  AND (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.video_requests vr
      WHERE vr.user_id = auth.uid()
        AND vr.id::text = (storage.foldername(name))[1]
    )
  )
);

DROP POLICY IF EXISTS "videos_admin_write" ON storage.objects;
CREATE POLICY "videos_admin_write"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'client-videos' AND public.is_admin());

DROP POLICY IF EXISTS "videos_admin_update" ON storage.objects;
CREATE POLICY "videos_admin_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'client-videos' AND public.is_admin())
WITH CHECK (bucket_id = 'client-videos' AND public.is_admin());

DROP POLICY IF EXISTS "videos_admin_delete" ON storage.objects;
CREATE POLICY "videos_admin_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'client-videos' AND public.is_admin());
