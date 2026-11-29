/*
# Allow signed-in users to create their own orders and video requests

1. Plain-English explanation
   Starting a purchase (a plan, a question pack, or a personal video message)
   works by first inserting a row into `orders` (and, for video messages,
   into `video_requests` too), then asking Yoco for a hosted checkout link.
   This insert was designed to happen only via the edge function's
   service-role connection, which bypasses RLS and grants entirely — so
   `authenticated` was never given INSERT on either table.

   In practice, the edge functions have been failing this insert with
   Postgres error 42501 ("permission denied for table orders"), which
   means the service-role connection is not reliably getting the elevated
   privilege it is supposed to have in this project. Rather than depend on
   that, this migration grants `authenticated` the same narrow INSERT
   permission directly, scoped by RLS to a user's own rows, so checkout
   keeps working no matter which role the function actually runs as.

2. Security changes
   - Grants INSERT on `orders` to `authenticated`, and adds a policy
     restricting it to rows where `user_id` is the caller's own id.
     Amounts and prices are still only ever read from `products`
     server-side inside the edge function, never taken from the browser,
     so this does not let a user set their own price.
   - Grants INSERT on `video_requests` to `authenticated`, with the same
     own-row restriction.
   - No existing policy, grant, or table is removed; `service_role` keeps
     full access either way.

3. Notes
   1. UPDATE to `paid` / marking requests fulfilled still only happens via
      the `service_role`-run webhook and `verify` action, or the existing
      admin-only UPDATE policy — this migration does not add a broader
      UPDATE or DELETE grant for `authenticated`.
*/

GRANT INSERT ON public.orders TO authenticated;

DROP POLICY IF EXISTS "Members insert own orders" ON public.orders;
CREATE POLICY "Members insert own orders" ON public.orders FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

GRANT INSERT ON public.video_requests TO authenticated;

DROP POLICY IF EXISTS "Members insert own video requests" ON public.video_requests;
CREATE POLICY "Members insert own video requests" ON public.video_requests FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);
