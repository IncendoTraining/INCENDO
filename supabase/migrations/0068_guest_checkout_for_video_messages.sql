/*
# Allow guest checkout for personal video messages

1. Plain-English explanation
   The personal video message page used to require a free account before
   anyone could even see it, purely because the whole order pipeline
   (orders.user_id, video_requests.user_id) was built assuming every buyer
   is a signed-in member. Henri wants this one product buyable with no
   account at all: a visitor fills in the form with a delivery email, pays,
   and the finished video is emailed to them — exactly like it already
   works for members, minus the "download it from your account" bonus,
   which still requires a user_id (see migration 0062's storage policy) and
   so stays member-only.

   Training plans and Ask Henri question packs are NOT affected: those
   still require an account, unchanged.

2. Schema changes
   - `orders.user_id` and `video_requests.user_id`: made nullable, and the
     `DEFAULT auth.uid()` dropped (it would silently insert NULL for a
     service-role call with no JWT anyway, but an explicit, documented
     nullable column is clearer than relying on that default's side effect).
   - New CHECK `orders_user_id_required_unless_guest_video`: `user_id` must
     still be set for every plan or question-pack order; it may only be
     NULL when the order is a video_request order. This keeps plans and
     question packs account-required at the database level, not just in
     application code.
   - `video_requests.delivery_email` was already NOT NULL, so a guest row
     already carries a way to reach the buyer without a user_id.

3. Security
   - No RLS or grant changes needed: both tables' INSERT/UPDATE for the
     checkout flow happen via the yoco-checkout and yoco-webhook edge
     functions' service-role connection, which already bypasses RLS and
     table grants entirely. The existing `authenticated`-only "insert own
     row" policies (migration 0047) are unaffected and simply never match
     for a guest row (user_id IS NULL never equals any auth.uid()) — guests
     were never going through that path in the first place.
   - A guest has no session to SELECT their own order or video_requests row
     with, so they were never relying on the existing "members read own"
     policies; they track their order only via the opaque order id in the
     browser's own URL after the Yoco redirect, exactly like the existing
     "verify" polling flow logged-in buyers already use.
*/

ALTER TABLE public.orders ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE public.orders ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.video_requests ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE public.video_requests ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_user_id_required_unless_guest_video;
ALTER TABLE public.orders ADD CONSTRAINT orders_user_id_required_unless_guest_video CHECK (
  user_id IS NOT NULL OR video_request_id IS NOT NULL
) NOT VALID;
