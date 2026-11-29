/*
# Multi-plan activations + relative training weeks

## Overview
Allows each athlete to activate multiple plans simultaneously, each with its own
activation date and independent progress. Training weeks become relative to the
athlete's activation date rather than fixed calendar dates.

## 1. New table: plan_activations
- id uuid pk
- user_id uuid -> auth.users, default auth.uid()
- product_id uuid -> products
- activation_date timestamptz NOT NULL DEFAULT now()
- current_week int NOT NULL DEFAULT 1
- is_completed boolean NOT NULL DEFAULT false
- created_at timestamptz NOT NULL DEFAULT now()

## 2. Security
- RLS enabled. Owner-scoped select/insert/update/delete policies TO authenticated
  using auth.uid() = user_id. user_id has DEFAULT auth.uid() so client inserts
  that omit user_id still pass WITH CHECK.

## 3. Notes
- Activations store only progress pointers, never plan content, so the fixed
  plan content (weeks/sessions) remains untouched.
- No changes to products, weeks, sessions, completions, or entitlements tables.
*/

CREATE TABLE IF NOT EXISTS public.plan_activations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  activation_date timestamptz NOT NULL DEFAULT now(),
  current_week int NOT NULL DEFAULT 1,
  is_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.plan_activations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "activations_select_own" ON public.plan_activations;
CREATE POLICY "activations_select_own"
  ON public.plan_activations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "activations_insert_own" ON public.plan_activations;
CREATE POLICY "activations_insert_own"
  ON public.plan_activations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "activations_update_own" ON public.plan_activations;
CREATE POLICY "activations_update_own"
  ON public.plan_activations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "activations_delete_own" ON public.plan_activations;
CREATE POLICY "activations_delete_own"
  ON public.plan_activations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_plan_activations_user_product
  ON public.plan_activations(user_id, product_id);

CREATE INDEX IF NOT EXISTS idx_plan_activations_product
  ON public.plan_activations(product_id);
