/*
# Starter plan banner: title and Strength discipline

1. Modified data
- `products` row for the Beginner Triathlon 4 Week Starter Plan (fixed id):
  - `disciplines` becomes {Swim,Bike,Run,Strength,Recovery} so the banner shows a strength icon.
  - `guidance.banner_title` set to "FREE 4-WEEK STARTER PLAN" (the banner heading).
2. Security
- No changes to tables, policies or grants.
3. Notes
- No sessions, weeks, coaching notes or user progress are touched.
*/

UPDATE public.products
SET disciplines = ARRAY['Swim','Bike','Run','Strength','Recovery'],
    guidance = coalesce(guidance, '{}'::jsonb) || jsonb_build_object('banner_title', 'FREE 4-WEEK STARTER PLAN')
WHERE id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01';
