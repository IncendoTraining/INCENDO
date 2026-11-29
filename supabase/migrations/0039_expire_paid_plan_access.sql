/*
# Expire paid plan access after the plan length plus 3 weeks

1. Plain-English summary
- Paid plans now have a time limit. The clock starts the first time a member starts the plan
  and runs for the plan length plus 3 weeks of leeway (a 24-week plan expires after 27 weeks).
- Exiting and restarting a plan does not reset the clock. Free plans never expire.
- Access checks (sessions, weeks, PDFs, starting/restarting a plan) already refuse expired
  entitlements via `has_plan_access`, so once `expires_at` passes the plan locks automatically.

2. New objects
- Function `set_entitlement_expiry_on_start()` (trigger, SECURITY DEFINER): when a plan
  activation is created or restarted, sets `entitlements.expires_at` if it is still empty.
- Trigger `plan_activation_sets_expiry` on `plan_activations` (AFTER INSERT OR UPDATE OF exited_at).

3. Data backfill
- Existing paid entitlements with an activation and no expiry get
  first activation created_at + (duration_weeks + 3) weeks.

4. Security
- Trigger function EXECUTE revoked from PUBLIC, anon and authenticated (only fired by the trigger).
*/

CREATE OR REPLACE FUNCTION public.set_entitlement_expiry_on_start()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.exited_at IS NULL THEN
    UPDATE public.entitlements e
    SET expires_at = now() + make_interval(weeks => p.duration_weeks + 3)
    FROM public.products p
    WHERE p.id = NEW.product_id
      AND p.access_type = 'paid'
      AND e.product_id = NEW.product_id
      AND e.user_id = NEW.user_id
      AND e.expires_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_entitlement_expiry_on_start() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS plan_activation_sets_expiry ON public.plan_activations;
CREATE TRIGGER plan_activation_sets_expiry
AFTER INSERT OR UPDATE OF exited_at ON public.plan_activations
FOR EACH ROW EXECUTE FUNCTION public.set_entitlement_expiry_on_start();

UPDATE public.entitlements e
SET expires_at = a.created_at + make_interval(weeks => p.duration_weeks + 3)
FROM public.plan_activations a
JOIN public.products p ON p.id = a.product_id
WHERE a.user_id = e.user_id
  AND a.product_id = e.product_id
  AND p.access_type = 'paid'
  AND e.expires_at IS NULL;
