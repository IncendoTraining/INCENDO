/*
  # Require an active entitlement to activate a training plan

  activations_insert_own only bound the row to its owner, so any signed-in athlete
  could POST a plan_activations row for any product id and have that plan appear in
  Active Plans without ever redeeming an access code.

  1. Changes
     - Replace activations_insert_own so the WITH CHECK additionally requires an
       active entitlement for the same user and product (admins exempt).
     - Replace activations_update_own with the same requirement on both sides, so an
       existing activation cannot be repointed at an unentitled product.

  2. Security
     - Ownership is still taken from auth.uid(); nothing is read from the request body.
     - Entitlements are written only by the service-role redemption function and by
       admins, so this cannot be self-granted.
*/

DROP POLICY IF EXISTS activations_insert_own ON public.plan_activations;
CREATE POLICY activations_insert_own ON public.plan_activations
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND (
      is_admin()
      OR EXISTS (
        SELECT 1 FROM public.entitlements e
        WHERE e.user_id = auth.uid()
          AND e.product_id = plan_activations.product_id
          AND e.is_active
      )
    )
  );

DROP POLICY IF EXISTS activations_update_own ON public.plan_activations;
CREATE POLICY activations_update_own ON public.plan_activations
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND (
      is_admin()
      OR EXISTS (
        SELECT 1 FROM public.entitlements e
        WHERE e.user_id = auth.uid()
          AND e.product_id = plan_activations.product_id
          AND e.is_active
      )
    )
  );
