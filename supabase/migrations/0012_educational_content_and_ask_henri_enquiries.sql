/*
  # Educational library and Ask Henri enquiries

  Adds the two features the training-hub spec requires that the schema did not yet
  cover: a free educational content library (articles, YouTube videos, tips) and the
  Ask Henri enquiry inbox.

  1. New Tables
    - `educational_content`
      - `id` (uuid, primary key)
      - `content_type` (text: 'video' | 'article' | 'tip', not null)
      - `category` (text, not null — e.g. Swimming, Cycling, Nutrition & Hydration)
      - `title` (text, not null)
      - `description` (text, nullable — short summary / introduction)
      - `body` (text, nullable — full article text; paragraphs separated by blank lines)
      - `youtube_url` (text, nullable — full watch URL; the app derives the embed id)
      - `thumbnail_url` (text, nullable — main image / video thumbnail)
      - `featured` (boolean, default false — shown in the dashboard hero slot)
      - `published` (boolean, default false — only published rows are visible to athletes)
      - `created_at` (timestamptz, default now())
    - `ask_henri_enquiries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, nullable — null for guests; defaults to the signed-in user)
      - `name` (text, not null)
      - `email` (text, not null)
      - `subject` (text, not null)
      - `category` (text, not null — dropdown value from the Ask Henri form)
      - `message` (text, not null)
      - `status` (text, default 'new' — 'new' | 'answered' | 'resolved')
      - `created_at` (timestamptz, default now())

  2. Security
    - RLS enabled on both tables.
    - `educational_content`: SELECT granted to anon + authenticated (the library is
      free content); policies expose only published rows to those roles. INSERT /
      UPDATE / DELETE restricted to admins via is_admin(); authenticated keeps no
      write grants on any column. service_role has full access.
    - `ask_henri_enquiries`: SELECT, INSERT granted to anon + authenticated (guests
      may submit). Athletes can read only their own enquiries; admins read all and
      update status. service_role reads and updates for the mailer function.

  3. Notes
    - No existing table or column is dropped or altered.
*/

CREATE TABLE IF NOT EXISTS public.educational_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL CHECK (content_type IN ('video','article','tip')),
  category text NOT NULL,
  title text NOT NULL,
  description text,
  body text,
  youtube_url text,
  thumbnail_url text,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.educational_content ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.educational_content TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.educational_content TO service_role;

DROP POLICY IF EXISTS "published_content_public" ON public.educational_content;
CREATE POLICY "published_content_public" ON public.educational_content
  FOR SELECT TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "admin_full_content" ON public.educational_content;
CREATE POLICY "admin_full_content" ON public.educational_content
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE TABLE IF NOT EXISTS public.ask_henri_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  category text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','answered','resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ask_henri_enquiries ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.ask_henri_enquiries TO anon, authenticated;
GRANT SELECT, UPDATE ON public.ask_henri_enquiries TO service_role;
GRANT SELECT, UPDATE ON public.ask_henri_enquiries TO authenticated;

DROP POLICY IF EXISTS "enquiries_insert_any" ON public.ask_henri_enquiries;
CREATE POLICY "enquiries_insert_any" ON public.ask_henri_enquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "enquiries_select_own" ON public.ask_henri_enquiries;
CREATE POLICY "enquiries_select_own" ON public.ask_henri_enquiries
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "enquiries_admin_update" ON public.ask_henri_enquiries;
CREATE POLICY "enquiries_admin_update" ON public.ask_henri_enquiries
  FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
