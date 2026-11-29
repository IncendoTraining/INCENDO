/*
# Ask Henri question credits (first question free, then paid)

1. New Tables
- `ask_henri_credits` - one row per member
  - `user_id` (uuid, PK, references auth.users)
  - `free_used` (boolean) - true once the member has used their free first question
  - `balance` (integer >= 0) - paid questions remaining
  - `updated_at` (timestamptz)

2. Modified Tables
- `orders`
  - `product_id` is now optional, so an order can be for a question pack instead of a plan.
  - New `question_pack` (text, 'single' or 'bundle10') and `questions` (integer > 0).
  - CHECK: every order is either for a plan or for a question pack, never both / neither.

3. New Functions
- `submit_ask_henri_question(...)` (SECURITY DEFINER, authenticated only)
  Uses the free question first, otherwise one paid credit, then stores the enquiry.
  Rejects with NO_CREDITS when the member has none. Question text is limited to 500 characters.
- `grant_question_credits(order_id, payment_id)` (SECURITY DEFINER, service_role only)
  Atomically marks a pending question-pack order paid and adds its questions to the
  member's balance. Calling it twice for the same order adds credits only once.

4. Security
- RLS on `ask_henri_credits`: members read their own row, admins read all. No client writes.
- Members can no longer insert enquiries directly; they must go through
  `submit_ask_henri_question`, so credits cannot be bypassed.

5. Backfill
- Members who already sent a question are marked as having used their free question.
*/

CREATE TABLE IF NOT EXISTS ask_henri_credits (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  free_used boolean NOT NULL DEFAULT false,
  balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE ask_henri_credits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ask_henri_credits FROM anon, authenticated;
GRANT SELECT ON ask_henri_credits TO authenticated;
GRANT SELECT, INSERT, UPDATE ON ask_henri_credits TO service_role;

DROP POLICY IF EXISTS "Members read own question credits" ON ask_henri_credits;
CREATE POLICY "Members read own question credits"
ON ask_henri_credits FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR is_admin());

INSERT INTO ask_henri_credits (user_id, free_used)
SELECT DISTINCT e.user_id, true
FROM ask_henri_enquiries e
JOIN auth.users u ON u.id = e.user_id
WHERE e.user_id IS NOT NULL
ON CONFLICT (user_id) DO NOTHING;

ALTER TABLE orders ALTER COLUMN product_id DROP NOT NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS question_pack text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS questions integer;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_question_pack_check') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_question_pack_check
      CHECK (question_pack IS NULL OR question_pack IN ('single', 'bundle10'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_questions_positive') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_questions_positive CHECK (questions IS NULL OR questions > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_plan_or_questions') THEN
    ALTER TABLE orders ADD CONSTRAINT orders_plan_or_questions CHECK (
      (product_id IS NOT NULL AND question_pack IS NULL AND questions IS NULL)
      OR (product_id IS NULL AND question_pack IS NOT NULL AND questions IS NOT NULL)
    );
  END IF;
END $$;

REVOKE INSERT ON ask_henri_enquiries FROM authenticated;
DROP POLICY IF EXISTS enquiries_insert_own ON ask_henri_enquiries;

CREATE OR REPLACE FUNCTION submit_ask_henri_question(
  p_name text, p_email text, p_subject text, p_category text, p_message text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_free_used boolean;
  v_balance integer;
  v_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'NOT_SIGNED_IN' USING ERRCODE = 'P0001';
  END IF;
  IF length(btrim(coalesce(p_message, ''))) = 0 OR length(btrim(p_message)) > 500 THEN
    RAISE EXCEPTION 'MESSAGE_LENGTH' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO ask_henri_credits (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  SELECT free_used, balance INTO v_free_used, v_balance
  FROM ask_henri_credits WHERE user_id = v_uid FOR UPDATE;

  IF NOT v_free_used THEN
    UPDATE ask_henri_credits SET free_used = true, updated_at = now() WHERE user_id = v_uid;
  ELSIF v_balance > 0 THEN
    UPDATE ask_henri_credits SET balance = balance - 1, updated_at = now() WHERE user_id = v_uid;
  ELSE
    RAISE EXCEPTION 'NO_CREDITS' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO ask_henri_enquiries (user_id, name, email, subject, category, message)
  VALUES (v_uid, btrim(p_name), btrim(p_email), btrim(p_subject), p_category, btrim(p_message))
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION submit_ask_henri_question(text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION submit_ask_henri_question(text, text, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION grant_question_credits(p_order_id uuid, p_payment_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid;
  v_questions integer;
BEGIN
  UPDATE orders
  SET status = 'paid', paid_at = now(), provider_payment_id = p_payment_id
  WHERE id = p_order_id AND status <> 'paid' AND questions IS NOT NULL
  RETURNING user_id, questions INTO v_user, v_questions;

  IF v_user IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO ask_henri_credits (user_id, balance) VALUES (v_user, v_questions)
  ON CONFLICT (user_id) DO UPDATE
    SET balance = ask_henri_credits.balance + EXCLUDED.balance, updated_at = now();
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION grant_question_credits(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION grant_question_credits(uuid, text) TO service_role;
