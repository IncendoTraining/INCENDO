/*
# Grant authenticated the table-level privileges its own policies already assume

1. Plain-English explanation
   Postgres checks two separate gates before a query can touch a row: the
   table-level GRANT (do you have any right to this table at all) and, only
   after that passes, Row Level Security (which specific rows can you see).
   The original schema (migration 0001) created RLS policies for signed-in
   users on products, profiles, entitlements, training_weeks,
   training_sessions, plan_activations, workout_completions,
   race_predictions, nutrition_plans, recovery_records,
   assistant_conversations, access_codes and content — but never ran the
   matching GRANT. Later tables (orders, ask_henri_credits, video_requests)
   got this right. Signed-in users were being blocked at the first gate
   before their policies ever had a chance to run, surfacing in the app as
   "permission denied for table products" / "profiles" / etc. and an empty
   plan library.

2. Security changes
   None. This does not add or change any policy, and it does not grant
   anything to `anon`. It only grants `authenticated` the privilege level
   each table's existing policy already restricts to "signed in, and only
   your own rows / entitled products / admin" — RLS continues to filter
   every row exactly as before.

3. Notes
   1. Matches the GRANT + policy pattern already used correctly in
      migrations 0032, 0034 and 0037.
   2. INSERT/DELETE on `profiles` stays revoked per migration 0017 (no
      policy permits either; profile rows are created by a trigger).
   3. `profiles` UPDATE stays column-scoped to (first_name, last_name) per
      migration 0003 — this migration grants SELECT only and does not
      touch or widen that column restriction.
*/

GRANT SELECT ON public.products TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;

GRANT SELECT ON public.profiles TO authenticated;

GRANT SELECT ON public.entitlements TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.entitlements TO authenticated;

GRANT SELECT ON public.training_weeks TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.training_weeks TO authenticated;

GRANT SELECT ON public.training_sessions TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.training_sessions TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_activations TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workout_completions TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.race_predictions TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.nutrition_plans TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.recovery_records TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.assistant_conversations TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.access_codes TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.content TO authenticated;
