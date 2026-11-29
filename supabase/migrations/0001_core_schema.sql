/*
# INCENDO Triathlon Training Hub — Core Schema

## Overview
Full data model: athlete profiles, training products (with private PDF references),
access codes, entitlements, structured training weeks/sessions, workout completion,
race predictions, nutrition plans, recovery records, AI assistant conversations and
admin-managed content.

## Tables
1. profiles — public user profile (name, role, status). role is 'athlete' or 'admin'.
2. products — training programmes with private PDF storage path.
3. access_codes — hashed unique codes tied to a product. Admin-only access.
4. entitlements — grants user access to a product (from code redemption or admin grant).
5. training_weeks — optional structured weeks per product.
6. training_sessions — optional structured sessions within a week.
7. workout_completions — per-user session completion + notes.
8. race_predictions — saved predictor inputs/outputs.
9. nutrition_plans — saved nutrition plans.
10. recovery_records — saved recovery checklist + notes.
11. assistant_conversations — AI chat history.
12. content — admin-managed key/value content.

## Security
- RLS on every table.
- is_admin() helper reads JWT app_metadata.role.
- Owner-scoped CRUD for personal tables; entitlement-gated reads for product content;
  admin-only write for products/weeks/sessions/codes/content.
- Profiles auto-seeded on auth.users insert via trigger.
- Storage bucket 'training-pdfs' is private; admin writes, edge function issues signed URLs.
*/

-- ---------- helper: is_admin ----------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  first_name text,
  last_name text,
  role text NOT NULL DEFAULT 'athlete' CHECK (role IN ('athlete','admin')),
  account_status text NOT NULL DEFAULT 'active' CHECK (account_status IN ('active','suspended')),
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ---------- products ----------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  duration_weeks int NOT NULL DEFAULT 12,
  intro text,
  pdf_storage_path text,
  pdf_uploaded_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- ---------- access_codes ----------
CREATE TABLE IF NOT EXISTS public.access_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash text NOT NULL UNIQUE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  label text,
  expires_at timestamptz,
  redeemed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  redeemed_at timestamptz,
  is_revoked boolean NOT NULL DEFAULT false,
  is_reusable boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_access_codes_product ON public.access_codes(product_id);
CREATE INDEX IF NOT EXISTS idx_access_codes_hash ON public.access_codes(code_hash);

ALTER TABLE public.access_codes ENABLE ROW LEVEL SECURITY;

-- ---------- entitlements ----------
CREATE TABLE IF NOT EXISTS public.entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'code' CHECK (source IN ('code','manual','purchase')),
  is_active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  revoked_reason text
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_entitlements_unique
  ON public.entitlements(user_id, product_id)
  WHERE is_active;

ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;

-- Now apply product policies (entitlements exists).
DROP POLICY IF EXISTS "products_select_entitled_or_admin" ON public.products;
CREATE POLICY "products_select_entitled_or_admin"
  ON public.products FOR SELECT TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.entitlements e
      WHERE e.user_id = auth.uid()
        AND e.product_id = products.id
        AND e.is_active
    )
  );

DROP POLICY IF EXISTS "products_admin_write" ON public.products;
CREATE POLICY "products_admin_write"
  ON public.products FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- access_codes policies (admin only)
DROP POLICY IF EXISTS "access_codes_admin_all" ON public.access_codes;
CREATE POLICY "access_codes_admin_all"
  ON public.access_codes FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- entitlements policies
DROP POLICY IF EXISTS "entitlements_select_own_or_admin" ON public.entitlements;
CREATE POLICY "entitlements_select_own_or_admin"
  ON public.entitlements FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "entitlements_admin_write" ON public.entitlements;
CREATE POLICY "entitlements_admin_write"
  ON public.entitlements FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---------- training_weeks ----------
CREATE TABLE IF NOT EXISTS public.training_weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  week_number int NOT NULL,
  title text,
  objectives text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, week_number)
);

ALTER TABLE public.training_weeks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "training_weeks_select_entitled_or_admin" ON public.training_weeks;
CREATE POLICY "training_weeks_select_entitled_or_admin"
  ON public.training_weeks FOR SELECT TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.entitlements e
      WHERE e.user_id = auth.uid()
        AND e.product_id = training_weeks.product_id
        AND e.is_active
    )
  );

DROP POLICY IF EXISTS "training_weeks_admin_write" ON public.training_weeks;
CREATE POLICY "training_weeks_admin_write"
  ON public.training_weeks FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---------- training_sessions ----------
CREATE TABLE IF NOT EXISTS public.training_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  week_id uuid REFERENCES public.training_weeks(id) ON DELETE CASCADE,
  week_number int NOT NULL,
  day_of_week smallint NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  sport text NOT NULL CHECK (sport IN ('swim','bike','run','strength','recovery','rest','brick')),
  title text NOT NULL,
  duration_min int,
  warmup text,
  main_set text,
  cooldown text,
  intensity text,
  target_pace text,
  target_power text,
  target_hr text,
  coach_notes text,
  objective text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_product_week
  ON public.training_sessions(product_id, week_number, day_of_week, sort_order);

ALTER TABLE public.training_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "training_sessions_select_entitled_or_admin" ON public.training_sessions;
CREATE POLICY "training_sessions_select_entitled_or_admin"
  ON public.training_sessions FOR SELECT TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.entitlements e
      WHERE e.user_id = auth.uid()
        AND e.product_id = training_sessions.product_id
        AND e.is_active
    )
  );

DROP POLICY IF EXISTS "training_sessions_admin_write" ON public.training_sessions;
CREATE POLICY "training_sessions_admin_write"
  ON public.training_sessions FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---------- workout_completions ----------
CREATE TABLE IF NOT EXISTS public.workout_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES public.training_sessions(id) ON DELETE CASCADE,
  is_completed boolean NOT NULL DEFAULT true,
  completed_at timestamptz NOT NULL DEFAULT now(),
  personal_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, session_id)
);

ALTER TABLE public.workout_completions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "completions_select_own" ON public.workout_completions;
CREATE POLICY "completions_select_own"
  ON public.workout_completions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "completions_upsert_own" ON public.workout_completions;
CREATE POLICY "completions_upsert_own"
  ON public.workout_completions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "completions_update_own" ON public.workout_completions;
CREATE POLICY "completions_update_own"
  ON public.workout_completions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "completions_delete_own" ON public.workout_completions;
CREATE POLICY "completions_delete_own"
  ON public.workout_completions FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ---------- race_predictions ----------
CREATE TABLE IF NOT EXISTS public.race_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text,
  inputs jsonb NOT NULL,
  results jsonb NOT NULL,
  assumptions jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.race_predictions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "predictions_select_own" ON public.race_predictions;
CREATE POLICY "predictions_select_own"
  ON public.race_predictions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "predictions_insert_own" ON public.race_predictions;
CREATE POLICY "predictions_insert_own"
  ON public.race_predictions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "predictions_update_own" ON public.race_predictions;
CREATE POLICY "predictions_update_own"
  ON public.race_predictions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "predictions_delete_own" ON public.race_predictions;
CREATE POLICY "predictions_delete_own"
  ON public.race_predictions FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ---------- nutrition_plans ----------
CREATE TABLE IF NOT EXISTS public.nutrition_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text,
  inputs jsonb NOT NULL,
  products jsonb NOT NULL DEFAULT '[]'::jsonb,
  targets jsonb NOT NULL DEFAULT '{}'::jsonb,
  schedule jsonb NOT NULL DEFAULT '[]'::jsonb,
  totals jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nutrition_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "nutrition_select_own" ON public.nutrition_plans;
CREATE POLICY "nutrition_select_own"
  ON public.nutrition_plans FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "nutrition_insert_own" ON public.nutrition_plans;
CREATE POLICY "nutrition_insert_own"
  ON public.nutrition_plans FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "nutrition_update_own" ON public.nutrition_plans;
CREATE POLICY "nutrition_update_own"
  ON public.nutrition_plans FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "nutrition_delete_own" ON public.nutrition_plans;
CREATE POLICY "nutrition_delete_own"
  ON public.nutrition_plans FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ---------- recovery_records ----------
CREATE TABLE IF NOT EXISTS public.recovery_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  race_format text NOT NULL,
  race_duration_min int,
  checklist jsonb NOT NULL DEFAULT '{}'::jsonb,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.recovery_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "recovery_select_own" ON public.recovery_records;
CREATE POLICY "recovery_select_own"
  ON public.recovery_records FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "recovery_insert_own" ON public.recovery_records;
CREATE POLICY "recovery_insert_own"
  ON public.recovery_records FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "recovery_update_own" ON public.recovery_records;
CREATE POLICY "recovery_update_own"
  ON public.recovery_records FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "recovery_delete_own" ON public.recovery_records;
CREATE POLICY "recovery_delete_own"
  ON public.recovery_records FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ---------- assistant_conversations ----------
CREATE TABLE IF NOT EXISTS public.assistant_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text,
  context jsonb NOT NULL DEFAULT '{}'::jsonb,
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.assistant_conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "convos_select_own" ON public.assistant_conversations;
CREATE POLICY "convos_select_own"
  ON public.assistant_conversations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "convos_insert_own" ON public.assistant_conversations;
CREATE POLICY "convos_insert_own"
  ON public.assistant_conversations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "convos_update_own" ON public.assistant_conversations;
CREATE POLICY "convos_update_own"
  ON public.assistant_conversations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "convos_delete_own" ON public.assistant_conversations;
CREATE POLICY "convos_delete_own"
  ON public.assistant_conversations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ---------- content (admin-managed key/value) ----------
CREATE TABLE IF NOT EXISTS public.content (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "content_select_all" ON public.content;
CREATE POLICY "content_select_all"
  ON public.content FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "content_admin_write" ON public.content;
CREATE POLICY "content_admin_write"
  ON public.content FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---------- seed default content ----------
INSERT INTO public.content (key, value) VALUES
  ('consultation', '{"price": 500, "currency": "ZAR", "duration_min": 30, "email": "henri@henrischoeman.com"}'::jsonb),
  ('coaching', '{"url": "https://incendotraining.com", "label": "Explore Personalised Coaching"}'::jsonb),
  ('nutrition_reference', '{"carb_min_g_hr": 30, "carb_max_g_hr": 90, "sodium_min_mg_hr": 300, "sodium_max_mg_hr": 1000, "fluid_min_ml_hr": 400, "fluid_max_ml_hr": 800, "disclaimer": "General sports-fuelling guidance, not individual medical advice."}'::jsonb),
  ('recovery_guidance', '{"immediate": ["Move to a safe recovery area","Rehydrate according to thirst and individual needs","Begin replacing energy with familiar foods and drinks","Consider carbohydrates and protein as part of recovery","Change out of wet or uncomfortable clothing","Follow event medical guidance"],"first_2_6h": ["Eat a balanced meal containing carbohydrates and protein","Continue normal hydration and replace fluid losses appropriately","Rest and minimise unnecessary physical stress","Monitor for unusual symptoms"],"first_24h": ["Prioritise sleep","Eat regular, balanced meals","Avoid hard training","Use gentle mobility only if comfortable","Continue monitoring hydration and general wellbeing"],"days_2_7": ["Gradual return to movement","General recovery guidance based on race duration and perceived fatigue","Avoid a fixed return-to-training date without adequate context"],"medical": ["Chest pain, fainting, confusion, severe breathlessness, collapse, persistent vomiting or signs of serious heat illness require urgent medical assessment."]}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ---------- triggers ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'first_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'last_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------- private storage bucket for PDFs ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('training-pdfs', 'training-pdfs', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "pdfs_authed_read" ON storage.objects;
CREATE POLICY "pdfs_authed_read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'training-pdfs');

DROP POLICY IF EXISTS "pdfs_admin_write" ON storage.objects;
CREATE POLICY "pdfs_admin_write"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'training-pdfs' AND public.is_admin());

DROP POLICY IF EXISTS "pdfs_admin_update" ON storage.objects;
CREATE POLICY "pdfs_admin_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'training-pdfs' AND public.is_admin())
  WITH CHECK (bucket_id = 'training-pdfs' AND public.is_admin());

DROP POLICY IF EXISTS "pdfs_admin_delete" ON storage.objects;
CREATE POLICY "pdfs_admin_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'training-pdfs' AND public.is_admin());
