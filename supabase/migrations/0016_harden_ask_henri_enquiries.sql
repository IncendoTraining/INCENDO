/*
# Harden the Ask Henri enquiry table

1. Changes
   - Adds a `notified_at` timestamp to `ask_henri_enquiries` so the email
     notification for an enquiry can be claimed exactly once. The notifier
     function updates this column only while it is still null, which makes
     replaying an enquiry id unable to send a second email.
   - Gives `user_id` a default of `auth.uid()` so a signed-in submission is
     always attributed to the person who sent it.

2. Security
   - Replaces the INSERT policy `enquiries_insert_any`, whose check was
     `true`, with one that only accepts an enquiry whose `user_id` is either
     empty (anonymous visitor) or the caller's own id. Previously a signed-in
     user could file a question under another member's account.
   - Narrows the INSERT privilege to the submission columns only, so the
     client can no longer supply `status` or `notified_at`.
   - Narrows the admin UPDATE privilege to the `status` column, which is the
     only field the admin inbox changes.

3. Notes
   1. Existing rows are untouched; `notified_at` is left null for them, which
      only means an already-sent historical enquiry could be claimed once more
      by the notifier, and the age check in the function blocks that too.
   2. No data is removed or rewritten by this migration.
*/

ALTER TABLE ask_henri_enquiries
  ADD COLUMN IF NOT EXISTS notified_at timestamptz;

ALTER TABLE ask_henri_enquiries
  ALTER COLUMN user_id SET DEFAULT auth.uid();

DROP POLICY IF EXISTS "enquiries_insert_any" ON ask_henri_enquiries;
CREATE POLICY "enquiries_insert_own_or_anonymous"
  ON ask_henri_enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());

REVOKE INSERT, UPDATE, DELETE, SELECT ON ask_henri_enquiries FROM anon;
REVOKE INSERT, UPDATE, DELETE ON ask_henri_enquiries FROM authenticated;

GRANT INSERT (user_id, name, email, subject, category, message)
  ON ask_henri_enquiries TO anon, authenticated;
GRANT UPDATE (status) ON ask_henri_enquiries TO authenticated;
GRANT SELECT ON ask_henri_enquiries TO authenticated;
