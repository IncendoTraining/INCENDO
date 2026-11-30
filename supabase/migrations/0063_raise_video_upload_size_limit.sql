/*
# Raise the client-videos bucket's file size limit

1. Problem
   - Migration 0062 created the `client-videos` storage bucket without an
     explicit `file_size_limit`, so Supabase applied its project-wide default
     (commonly far too small for a real personal video — a 1-2 minute phone
     recording routinely exceeds 50MB). The admin upload failed silently from
     the user's point of view (a generic "could not be uploaded" message,
     since the real Supabase error wasn't surfaced in the UI until now).

2. Fix
   - Sets `file_size_limit` to 500MB and restricts `allowed_mime_types` to
     common video formats, on the existing bucket row (UPDATE, not INSERT,
     since the bucket already exists from migration 0062).

3. Important notes
   1. 500MB comfortably covers a 1-2 minute phone-recorded video at typical
      bitrates, with headroom for 4K footage.
   2. Idempotent: plain UPDATE, safe to re-run.
*/

UPDATE storage.buckets
SET
  file_size_limit = 524288000, -- 500MB
  allowed_mime_types = ARRAY['video/mp4', 'video/quicktime', 'video/x-m4v', 'video/webm', 'video/x-msvideo']
WHERE id = 'client-videos';
