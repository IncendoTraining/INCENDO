/*
# Add unique constraint on entitlements (user_id, product_id)

1. Changes
- Adds a UNIQUE constraint on the (user_id, product_id) pair of the `entitlements` table.
- This is required for the redeem-code edge function's upsert (onConflict: 'user_id,product_id')
  to work correctly — without it, re-redeeming a code creates duplicate entitlement rows
  instead of updating the existing one.
2. Security
- No RLS or policy changes.
3. Notes
- The constraint is safe to add: the table is currently empty, so there are no duplicates to conflict.
*/

CREATE UNIQUE INDEX IF NOT EXISTS entitlements_user_product_uniq
  ON public.entitlements (user_id, product_id);
