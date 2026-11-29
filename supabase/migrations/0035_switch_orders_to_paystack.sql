/*
# Switch plan orders to Paystack

Plain English: plan purchases now go through Paystack instead of Yoco.

1. Modified Tables
- `orders`: `provider` now defaults to 'paystack'. `provider_checkout_id`
  holds the Paystack transaction reference.

2. Security
- No policy or grant changes. Orders remain readable only by their owner
  (and admins) and writable only by server functions.

3. Notes
1. `payment_settings` is no longer used: Paystack signs webhooks with the
   account's secret key, so no separate signing secret is stored. The table
   stays locked to server functions only and is left in place (it is empty).
*/

ALTER TABLE orders ALTER COLUMN provider SET DEFAULT 'paystack';
