/*
# Support auto-syncing videos from the INCENDO YouTube channel

1. Plain-English explanation
   The Learn page already supports 'video' content with a youtube_url, but every
   row had to be added by hand. To let a scheduled job pull in new uploads from
   the INCENDO YouTube channel automatically, each synced row needs a stable way
   to tell "this video already exists, update it" from "this is a new upload,
   insert it" — the YouTube video id itself is the natural key, since the same
   video should never be inserted twice no matter how many times the sync runs.

2. Schema changes
   - Adds `youtube_video_id` (text, nullable, unique) to `educational_content`:
     the bare YouTube video id (e.g. "dQw4w9WgXcQ"), filled in only for rows the
     sync creates. Existing hand-written rows are unaffected and stay null.
   - Adds `source` (text, default 'manual', either 'manual' or 'youtube_sync') so
     admin tooling can tell which rows are hand-curated vs auto-imported, without
     changing how any existing row behaves.

2. Security changes
   None. No grant or policy changes; the sync function runs as service_role,
   which already has full access to this table from migration 0012 (and, as a
   safety net, migration 0048).

3. Notes
   1. New columns are nullable / defaulted, so this does not require backfilling
      any existing row.
*/

ALTER TABLE public.educational_content
  ADD COLUMN IF NOT EXISTS youtube_video_id text,
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'manual';

ALTER TABLE public.educational_content
  ADD CONSTRAINT educational_content_source_check CHECK (source IN ('manual', 'youtube_sync'));

CREATE UNIQUE INDEX IF NOT EXISTS educational_content_youtube_video_id_key
  ON public.educational_content (youtube_video_id)
  WHERE youtube_video_id IS NOT NULL;
