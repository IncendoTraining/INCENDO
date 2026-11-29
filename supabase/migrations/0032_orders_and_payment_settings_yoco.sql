/*
# Add plan orders and private payment settings (Yoco, ZAR)

Plain English: records each plan purchase made through Yoco so a paid plan
unlocks automatically once payment is confirmed, and stores the private Yoco
webhook signing secret where no app user can read it.

1. New Tables
- `orders`
  - `id` (uuid, primary key)
  - `user_id` (uuid, buyer, defaults to the signed-in user)
  - `product_id` (uuid, the plan bought)
  - `amount_cents` (integer, price charged, taken from products server-side)
  - `currency` (text, always 'ZAR')
  - `status` (pending | paid | failed | cancelled)
  - `provider` (text, 'yoco')
  - `provider_checkout_id` (text, unique Yoco checkout id)
  - `provider_payment_id` (text, Yoco payment id once paid)
  - `created_at`, `paid_at`
- `payment_settings`
  - `key` (text, primary key), `value` (text), `updated_at`

2. Security
- RLS enabled on both tables.
- `orders`: members can read only their own orders; admins can read all.
  No insert/update/delete grants for app users: orders are created and
  marked paid only by server functions (service role).
- `payment_settings`: no policies and no grants to anon/authenticated, so it
  is readable only by server functions.

3. Notes
1. Prices are never taken from the browser; the checkout function reads them
   from `products`.
2. The webhook only marks an order paid after verifying Yoco's signature and
   matching the amount.
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id),
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  currency text NOT NULL DEFAULT 'ZAR' CHECK (currency = 'ZAR'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','cancelled')),
  provider text NOT NULL DEFAULT 'yoco',
  provider_checkout_id text UNIQUE,
  provider_payment_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);

CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders(user_id);
CREATE INDEX IF NOT EXISTS orders_product_id_idx ON orders(product_id);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON orders TO authenticated;
GRANT SELECT, INSERT, UPDATE ON orders TO service_role;

DROP POLICY IF EXISTS "Members read own orders" ON orders;
CREATE POLICY "Members read own orders" ON orders FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins read all orders" ON orders;
CREATE POLICY "Admins read all orders" ON orders FOR SELECT
TO authenticated USING (public.is_admin());

CREATE TABLE IF NOT EXISTS payment_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE payment_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON payment_settings FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON payment_settings TO service_role;
