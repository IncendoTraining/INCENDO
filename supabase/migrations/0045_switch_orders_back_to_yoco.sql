/*
# Switch plan orders back to Yoco

1. Changes
- `orders.provider` default reverts to 'yoco'. Migration 0035 had switched the
  default to 'paystack'; the app now uses Yoco's hosted Checkout API
  (`yoco-checkout` / `yoco-webhook` / `yoco-admin` edge functions) instead.
- Existing rows are untouched: each order keeps whatever provider it was actually
  created with, since that is what its `provider_checkout_id` was issued by.

2. Security
- No changes to RLS, policies or grants.
*/

ALTER TABLE orders ALTER COLUMN provider SET DEFAULT 'yoco';
