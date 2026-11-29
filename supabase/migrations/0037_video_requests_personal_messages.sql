/*
# Personal video messages from Henri (R1,500)

1. New Tables
- `video_requests` - a member's order for a personal video message (up to 2 minutes, delivered by email within 7 days)
  - `id` (uuid, PK), `user_id` (uuid, defaults to the signed-in member)
  - `occasion` (race_motivation, training, advice, birthday, fan, other)
  - `recipient_name` (who the video is for), `name_pronunciation` (optional)
  - `from_name` (optional, who it is from if a gift)
  - `event_name`, `event_date` (optional, e.g. race or birthday)
  - `details` (exactly what Henri should say, 20-1000 characters)
  - `delivery_email` (where the finished video is emailed)
  - `status` (pending_payment, paid, in_progress, delivered, cancelled)
  - `created_at`, `paid_at`, `due_by` (paid + 7 days), `delivered_at`

2. Modified Tables
- `orders`: new `video_request_id` (FK). The "plan or questions" rule is replaced by
  `orders_single_item`: every order is for exactly one of a plan, a question pack, or a video request.

3. New Functions
- `mark_video_request_paid(order_id, payment_id)` (SECURITY DEFINER, service_role only):
  atomically marks the order paid and the request paid with a 7-day due date. Returns true
  only the first time, so the notification email is sent once.

4. Security
- RLS on `video_requests`: members read their own requests, admins read all.
- Only admins can update, and only the `status` and `delivered_at` columns.
- Members cannot insert directly; requests are created by the payment service after validation.
*/

CREATE TABLE IF NOT EXISTS video_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  occasion text NOT NULL CHECK (occasion IN ('race_motivation', 'training', 'advice', 'birthday', 'fan', 'other')),
  recipient_name text NOT NULL CHECK (char_length(btrim(recipient_name)) BETWEEN 1 AND 80),
  name_pronunciation text CHECK (name_pronunciation IS NULL OR char_length(name_pronunciation) <= 120),
  from_name text CHECK (from_name IS NULL OR char_length(from_name) <= 80),
  event_name text CHECK (event_name IS NULL OR char_length(event_name) <= 120),
  event_date date,
  details text NOT NULL CHECK (char_length(btrim(details)) BETWEEN 20 AND 1000),
  delivery_email text NOT NULL CHECK (char_length(delivery_email) <= 254 AND delivery_email ~ '^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$'),
  status text NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'paid', 'in_progress', 'delivered', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  due_by timestamptz,
  delivered_at timestamptz
);

CREATE INDEX IF NOT EXISTS video_requests_user_idx ON video_requests (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS video_requests_status_idx ON video_requests (status, due_by);

ALTER TABLE video_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON video_requests FROM anon, authenticated;
GRANT SELECT ON video_requests TO authenticated;
GRANT UPDATE (status, delivered_at) ON video_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE ON video_requests TO service_role;

DROP POLICY IF EXISTS "Members read own video requests" ON video_requests;
CREATE POLICY "Members read own video requests"
ON video_requests FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "Admins update video requests" ON video_requests;
CREATE POLICY "Admins update video requests"
ON video_requests FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

ALTER TABLE orders ADD COLUMN IF NOT EXISTS video_request_id uuid REFERENCES video_requests(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS orders_video_request_idx ON orders (video_request_id);

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_plan_or_questions;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_single_item') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_single_item CHECK (
      (product_id IS NOT NULL AND question_pack IS NULL AND questions IS NULL AND video_request_id IS NULL)
      OR (product_id IS NULL AND question_pack IS NOT NULL AND questions IS NOT NULL AND video_request_id IS NULL)
      OR (product_id IS NULL AND question_pack IS NULL AND questions IS NULL AND video_request_id IS NOT NULL)
    ) NOT VALID;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION mark_video_request_paid(p_order_id uuid, p_payment_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request uuid;
BEGIN
  UPDATE orders
  SET status = 'paid', paid_at = now(), provider_payment_id = p_payment_id
  WHERE id = p_order_id AND status <> 'paid' AND video_request_id IS NOT NULL
  RETURNING video_request_id INTO v_request;

  IF v_request IS NULL THEN
    RETURN false;
  END IF;

  UPDATE video_requests
  SET status = 'paid', paid_at = now(), due_by = now() + interval '7 days'
  WHERE id = v_request AND status = 'pending_payment';
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION mark_video_request_paid(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION mark_video_request_paid(uuid, text) TO service_role;
