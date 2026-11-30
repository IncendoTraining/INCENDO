/*
# Ask Henri: admin reply shown in-app, with an unread badge

1. Purpose
- Today an admin can only mark an enquiry's status and get a mailto: link; there is
  no way to type an answer that the member then sees in the app. Adds that.

2. New columns on `ask_henri_enquiries`
- `answer` (text, nullable) — Henri's written reply, shown to the member in-app.
- `answered_at` (timestamptz, nullable) — set when `answer` is first saved; used to
  order "My Questions" and to detect a newly-answered question.
- `answer_seen_at` (timestamptz, nullable) — set when the member has opened/viewed
  the answer, so the Ask Henri nav badge can tell seen apart from unseen.

3. Security
- No RLS/grant changes needed: members already SELECT only their own rows (or all,
  if admin) per the existing `enquiries_select_own` policy from migration 0012, and
  only admins may UPDATE per `enquiries_admin_update` — so only an admin can set
  `answer`/`answered_at`. Members need to set their own `answer_seen_at` once they've
  viewed an answer; that is narrower than the existing admin-only UPDATE policy, so a
  dedicated member-scoped UPDATE policy is added for that column's use case alone,
  enforced via a trigger that only allows changing `answer_seen_at` and nothing else.

4. Notes
- No existing data is touched. Existing rows get NULL for all three new columns,
  which the app already treats as "not yet answered" / "not yet seen".
*/

ALTER TABLE public.ask_henri_enquiries
  ADD COLUMN IF NOT EXISTS answer text,
  ADD COLUMN IF NOT EXISTS answered_at timestamptz,
  ADD COLUMN IF NOT EXISTS answer_seen_at timestamptz;

-- Let members mark their own answer as seen, without granting them any other write.
-- The trigger below enforces that this policy can only ever change answer_seen_at.
DROP POLICY IF EXISTS "enquiries_mark_answer_seen" ON public.ask_henri_enquiries;
CREATE POLICY "enquiries_mark_answer_seen" ON public.ask_henri_enquiries
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.enforce_enquiry_seen_only_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Admins (covered by enquiries_admin_update) may change anything; this guard only
  -- restricts the non-admin, own-row path opened by enquiries_mark_answer_seen above.
  IF is_admin() THEN
    RETURN NEW;
  END IF;
  IF NEW.name IS DISTINCT FROM OLD.name
    OR NEW.email IS DISTINCT FROM OLD.email
    OR NEW.subject IS DISTINCT FROM OLD.subject
    OR NEW.category IS DISTINCT FROM OLD.category
    OR NEW.message IS DISTINCT FROM OLD.message
    OR NEW.status IS DISTINCT FROM OLD.status
    OR NEW.answer IS DISTINCT FROM OLD.answer
    OR NEW.answered_at IS DISTINCT FROM OLD.answered_at
    OR NEW.user_id IS DISTINCT FROM OLD.user_id
  THEN
    RAISE EXCEPTION 'Only answer_seen_at may be updated by the question owner.' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enquiry_seen_only_update ON public.ask_henri_enquiries;
CREATE TRIGGER trg_enquiry_seen_only_update
  BEFORE UPDATE ON public.ask_henri_enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_enquiry_seen_only_update();

-- Keep answered_at in sync with answer being set for the first time, regardless of
-- which admin UI path performs the update.
CREATE OR REPLACE FUNCTION public.set_enquiry_answered_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.answer IS NOT NULL AND (OLD.answer IS NULL OR OLD.answer IS DISTINCT FROM NEW.answer) AND NEW.answered_at IS NULL THEN
    NEW.answered_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enquiry_set_answered_at ON public.ask_henri_enquiries;
CREATE TRIGGER trg_enquiry_set_answered_at
  BEFORE UPDATE ON public.ask_henri_enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_enquiry_answered_at();
