/*
# Sales fields for plans + Beginner 70.3 24-week plan

1. Modified Tables
- `products`
  - `subtitle` (text, nullable) - short tagline under the plan title
  - `purchase_url` (text, nullable) - external page where the plan is bought
  - `preview_images` (text[], default empty) - public, watermarked sample page images
  - `audience` (text[], default empty) - "Who is this plan for" bullet points
  - `included` (text[], default empty) - "What's included" bullet points

2. New Data
- Inserts the paid plan "BEGINNER 70.3 – 24-WEEK TRAINING PLAN" (R2,499) with a fixed id
  and slug `beginner-70-3-24-week`. Migration 0025 may already have created this row
  as a bare placeholder (name only) to satisfy a foreign key from training_weeks that
  is seeded before this migration runs; this insert upserts onto that same id so the
  product ends up fully populated either way.

3. Security
- No policy changes. Existing product policies apply (published plans readable by signed-in
  users, admins write). The full PDF stays in the private `training-pdfs` bucket, readable
  only by entitled users via the existing storage policy.
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS subtitle text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS purchase_url text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS preview_images text[] NOT NULL DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS audience text[] NOT NULL DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS included text[] NOT NULL DEFAULT '{}';

INSERT INTO products (
  id, slug, name, subtitle, description, intro, duration_weeks, category, level,
  access_type, price_cents, disciplines, purchase_url, preview_images, audience, included,
  guidance, is_active
) VALUES (
  'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02',
  'beginner-70-3-24-week',
  'BEGINNER 70.3 – 24-WEEK TRAINING PLAN',
  'Your structured pathway to completing your first 70.3.',
  'A 24-week programme designed for a newer triathlete preparing for a first 70.3. You do not need to be fast or experienced in every discipline. You do need to be healthy enough to train, willing to progress patiently and ready to make consistency part of your routine.',
  'Open the full plan and start at Week 01. Each week sets out every day from Monday to Sunday with the session, full session details and a coach''s cue. Friday is a complete rest day. Keep easy sessions genuinely easy and do not cram missed sessions into another day.',
  24,
  'Triathlon – 70.3',
  'Beginner',
  'paid',
  249900,
  ARRAY['Swim','Bike','Run','Strength','Recovery'],
  'https://incendotraining.com',
  ARRAY['/assets/previews/beginner-70-3-cover.webp','/assets/previews/beginner-70-3-week01.webp'],
  ARRAY[
    'Athletes with general fitness who are relatively new to structured triathlon training',
    'First-time 70.3 participants who want a clear, gradual pathway',
    'Athletes who need balanced development across swim, bike and run'
  ],
  ARRAY[
    '24 weeks of structured swim, bike, run, strength and recovery training',
    'Detailed instructions for every session – sets, durations, rest and effort targets, not just a workout title',
    'A coach''s cue for every session',
    'Clear training phases: Foundation, Aerobic Base, Build, Race Specific, Taper and Race Week',
    'Planned recovery weeks to absorb each training block',
    'RPE effort guide with a simple talk test',
    'How to train each discipline: swim, bike, run and strength',
    'Brick session, open-water and race-skills guidance',
    'Weekly nutrition, recovery and coaching lessons',
    'Race-day execution plan for the swim, bike, run and transitions',
    'Race-day checklist and final word from INCENDO'
  ],
  jsonb_build_object(
    'banner_title', 'Beginner 70.3',
    'disclaimer', 'This programme is general educational coaching guidance and is not an individualised medical or training prescription. Adjust sessions to your ability and conditions, and seek qualified medical or coaching advice where appropriate.'
  ),
  true
) ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  intro = EXCLUDED.intro,
  duration_weeks = EXCLUDED.duration_weeks,
  category = EXCLUDED.category,
  level = EXCLUDED.level,
  access_type = EXCLUDED.access_type,
  price_cents = EXCLUDED.price_cents,
  disciplines = EXCLUDED.disciplines,
  purchase_url = EXCLUDED.purchase_url,
  preview_images = EXCLUDED.preview_images,
  audience = EXCLUDED.audience,
  included = EXCLUDED.included,
  guidance = products.guidance || EXCLUDED.guidance,
  is_active = EXCLUDED.is_active;
