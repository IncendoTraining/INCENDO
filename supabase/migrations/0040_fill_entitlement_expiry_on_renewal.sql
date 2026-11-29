/*
# Start the expiry clock immediately when access is renewed on an already-started plan

1. Plain-English summary
- When a member buys a paid plan again (or redeems a new single-use code) the app clears the old
  expiry date. If the member already has that plan open, no new "start" happens, so this rule
  sets the fresh expiry (plan length + 3 weeks) straight away instead of leaving it empty forever.

2. New objects
- Function `fill_entitlement_expiry()` (trigger, SECURITY DEFINER).
- Trigger `entitlement_fills_expiry` on `entitlements` (BEFORE INSERT OR UPDATE OF expires_at, is_active).

3. Security
- Trigger function EXECUTE revoked from PUBLIC, anon and authenticated.
*/

CREATE OR REPLACE FUNCTION public.fill_entitlement_expiry()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_weeks int;
BEGIN
  IF NEW.expires_at IS NULL AND NEW.is_active THEN
    SELECT p.duration_weeks INTO v_weeks
    FROM public.products p
    WHERE p.id = NEW.product_id AND p.access_type = 'paid';
    IF v_weeks IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.plan_activations a
      WHERE a.user_id = NEW.user_id AND a.product_id = NEW.product_id AND a.exited_at IS NULL
    ) THEN
      NEW.expires_at := now() + make_interval(weeks => v_weeks + 3);
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.fill_entitlement_expiry() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS entitlement_fills_expiry ON public.entitlements;
CREATE TRIGGER entitlement_fills_expiry
BEFORE INSERT OR UPDATE OF expires_at, is_active ON public.entitlements
FOR EACH ROW EXECUTE FUNCTION public.fill_entitlement_expiry();
