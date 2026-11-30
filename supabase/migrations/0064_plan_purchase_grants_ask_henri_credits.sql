/*
# Buying a paid training plan grants 5 Ask Henri credits

1. Problem
   - Today only a question-pack purchase (orders.questions) adds to
     ask_henri_credits.balance, via grant_question_credits() (migration 0034).
     A plan purchase currently grants a product entitlement only — no Ask
     Henri credits at all.
   - Henri wants buying any paid plan to also hand the buyer 5 free Ask Henri
     questions, on top of whatever balance they already have.

2. Fix: grant_plan_purchase_credits(p_order_id, p_credits default 5)
   - SECURITY DEFINER, callable only by service_role (same pattern as
     grant_question_credits) — called from the yoco-webhook edge function
     right after it upserts the plan entitlement for a newly-paid plan order.
   - Idempotency: unlike grant_question_credits, this function does NOT flip
     orders.status itself (the webhook's existing plan-order branch already
     does that in the same request). Instead it uses a dedicated boolean
     column, orders.ask_henri_credits_granted, set in the same statement that
     adds the credits, so calling it twice for the same order (e.g. a retried
     webhook delivery) adds the 5 credits only once.
   - Only fires for actual plan orders (product_id IS NOT NULL) — a
     question-pack or video-request order calling this by mistake is a no-op.

3. Important notes
   1. Free plan activation never creates an orders row at all (confirmed:
      free plans skip payment/entitlement and go straight to
      plan_activations), so this can never fire for the free starter plan —
      only a genuine paid-plan purchase reaches this function.
   2. Idempotent migration: ADD COLUMN IF NOT EXISTS, CREATE OR REPLACE
      FUNCTION, safe to re-run.
*/

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS ask_henri_credits_granted boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.grant_plan_purchase_credits(p_order_id uuid, p_credits integer DEFAULT 5)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid;
BEGIN
  UPDATE orders
  SET ask_henri_credits_granted = true
  WHERE id = p_order_id
    AND product_id IS NOT NULL
    AND status = 'paid'
    AND ask_henri_credits_granted = false
  RETURNING user_id INTO v_user;

  IF v_user IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO ask_henri_credits (user_id, balance) VALUES (v_user, p_credits)
  ON CONFLICT (user_id) DO UPDATE
    SET balance = ask_henri_credits.balance + EXCLUDED.balance, updated_at = now();
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION grant_plan_purchase_credits(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION grant_plan_purchase_credits(uuid, integer) TO service_role;
