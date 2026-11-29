/*
# Restrict Ask Henri submissions to signed-in members

1. Plain-English explanation
   The Ask Henri page sits behind the sign-in screen, so only members can send a
   question. The database nevertheless still allowed a visitor who is not signed
   in to file enquiries directly, which could be used to flood the admin inbox.
   This migration removes that unused path.

2. Security changes
   - Revokes the column-scoped INSERT privilege on `ask_henri_enquiries` from `anon`.
   - Re-creates the INSERT policy so it targets `authenticated` only and still
     requires the enquiry to be filed under the sender's own account.

3. Notes
   1. No rows are changed; existing enquiries and the admin inbox are unaffected.
   2. The signed-in submission flow is unchanged.
*/

REVOKE INSERT ON ask_henri_enquiries FROM anon;

DROP POLICY IF EXISTS "enquiries_insert_own_or_anonymous" ON ask_henri_enquiries;
CREATE POLICY "enquiries_insert_own"
  ON ask_henri_enquiries FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());
