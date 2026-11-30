/*
# Fix "permission denied for table ask_henri_enquiries" when saving an answer

1. Root cause
- Migration 0016 (correctly, at the time) narrowed the `authenticated` role's
  UPDATE privilege on `ask_henri_enquiries` down to a single column:
  `GRANT UPDATE (status) ON ask_henri_enquiries TO authenticated;`
- Migration 0060 added the `answer`, `answered_at` and `answer_seen_at` columns
  and the RLS policies to let an admin write the first two and a member write
  the third on their own row, but never extended this column-level GRANT.
- Postgres checks column-level privileges before RLS is ever evaluated, so
  every attempt to update `answer` failed at the grant layer with "permission
  denied for table ask_henri_enquiries" — a generic, table-level wording that
  gives no hint it is actually a per-column privilege, not an RLS policy,
  rejecting the write.

2. Fix
- Extends the existing `authenticated` UPDATE grant to also cover `answer`,
  `answered_at` and `answer_seen_at`. This does not loosen security on its
  own: RLS still decides which specific rows and which specific combination
  of columns a given caller may actually change (`enquiries_admin_update` for
  admins; `enquiries_mark_answer_seen` plus its enforcing trigger for a
  member updating only their own `answer_seen_at`), exactly as migration 0060
  already set up. This migration only removes the grant-layer block that sat
  in front of those policies.

3. Notes
- No data changes. `status` keeps its existing grant; this only adds the
  three new columns to the same GRANT UPDATE list.
*/

GRANT UPDATE (status, answer, answered_at, answer_seen_at)
  ON public.ask_henri_enquiries TO authenticated;
