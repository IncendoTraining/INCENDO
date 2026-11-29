/*
# Beginner 70.3 – 18-week training plan (product + weeks)

1. New data
- `products`: paid plan "BEGINNER 70.3 – 18-WEEK TRAINING PLAN" (R2,299) with fixed id
  c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18 and slug `beginner-70-3-18-week`. Set up exactly like
  the 24-week plan: subtitle, description, intro, audience, what's included and guidance
  (safety, nutrition, effort guide, completion message, disclaimer, PDF extras).
- `training_weeks`: 18 rows with phase title, weekly purpose and nutrition / recovery /
  coaching lesson notes, copied from the supplied PDF.

2. Security
- No changes to tables, policies or grants.

3. Notes
1. Migration 0033 (the 18-week daily-session seed) joins against this product's
   `training_weeks`, so that migration creates this same product + weeks seed first
   to guarantee it finds its weeks regardless of ordering. This migration upserts the
   full product data onto that same row; the weeks insert here is now a no-op since
   0033 already created them with ON CONFLICT DO NOTHING, but is kept for clarity and
   so this migration is independently complete if ever replayed on its own.
*/

INSERT INTO products (
  id, slug, name, subtitle, description, intro, duration_weeks, category, level,
  access_type, price_cents, disciplines, purchase_url, preview_images, audience, included,
  guidance, is_active
) VALUES (
  'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18',
  'beginner-70-3-18-week',
  'BEGINNER 70.3 – 18-WEEK TRAINING PLAN',
  'A condensed, structured pathway to your first 70.3.',
  'An 18-week programme designed for an athlete with a modest fitness base who is preparing for a first 70.3. It is a more condensed pathway than the 24-week programme. You do not need to be fast, but you should already be comfortable with regular low-intensity activity and ready to train consistently. Progress patiently and adjust sessions to your ability.',
  'Open the full plan and start at Week 01. Each week sets out every day from Monday to Sunday with the session, full session details and a coach''s cue. Friday is a complete rest day. Keep easy sessions genuinely easy and do not cram missed sessions into another day.',
  18,
  'Triathlon – 70.3',
  'Beginner',
  'paid',
  229900,
  ARRAY['Swim','Bike','Run','Strength','Recovery'],
  'https://incendotraining.com',
  '{}',
  ARRAY[
    'Athletes with general fitness who are relatively new to structured triathlon training',
    'First-time 70.3 participants who can already undertake basic aerobic exercise',
    'Athletes who want a clear, progressive pathway across swim, bike and run'
  ],
  ARRAY[
    '18 weeks of structured swim, bike, run, strength and recovery training',
    'Detailed instructions for every session – sets, durations, rest and effort targets, not just a workout title',
    'A coach''s cue for every session',
    'Clear training phases: Foundation, Aerobic Development, Endurance Build, Race Specific, Taper and Race Week',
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
    'disclaimer', 'This programme is general educational coaching guidance and is not an individualised medical or training prescription. Adjust sessions to your ability and conditions, and seek qualified medical or coaching advice where appropriate.',
    'pdf_extras', jsonb_build_array(
      'How to train each discipline: swim, bike and run',
      'Race day execution: pacing, transitions and fuelling on the day'
    ),
    'safety', jsonb_build_array(
      'The plan assumes you can comfortably walk and undertake basic low-intensity exercise. It is not a zero-to-exercise programme. If you are starting from no exercise background, have a medical condition, or have current pain or injury, seek appropriate professional advice before beginning.',
      'Friday is a complete rest day. Keep easy sessions genuinely easy; do not cram missed sessions into another day.',
      'Run/walk is a valid training method and can remain part of your race strategy.',
      'If pain worsens, changes your movement or persists, stop and seek appropriate assessment.',
      'Stop exercising and seek help for chest pain, faintness, unusual shortness of breath, severe symptoms or concerning pain.',
      'Open-water swimming carries risk and must never be undertaken alone. Event rules and official safety instructions always take precedence.'
    ),
    'nutrition', jsonb_build_array(
      'Eat regular balanced meals containing carbohydrate, protein, healthy fats, fruit and vegetables.',
      'For rides longer than about 90 minutes, practice taking carbohydrate during the session, starting around 30-45 g/hour and building towards a tolerable race-day approach.',
      'Drink to thirst and adapt to heat and humidity.',
      'Prioritise sleep, recovery meals and easy days; no supplement is required to complete this plan.'
    ),
    'effort_guide', jsonb_build_array(
      jsonb_build_object('rpe','2-3','feel','Very easy / easy','talk','Comfortable full sentences; relaxed breathing.'),
      jsonb_build_object('rpe','4','feel','Steady and controlled','talk','Full sentences; breathing is deeper but controlled.'),
      jsonb_build_object('rpe','5','feel','Moderate / purposeful','talk','Shorter sentences; effort remains controlled.'),
      jsonb_build_object('rpe','6-8','feel','Hard / strong, controlled','talk','Short efforts only. RPE 8 is hard but controlled, not maximal.')
    ),
    'completion', jsonb_build_object(
      'headline', 'Final word from INCENDO',
      'message', 'Your first 70.3 is not about proving yourself in training. It is about building the habits, confidence and endurance to reach the start line healthy and enjoy the experience. Be patient, stay consistent, respect recovery and trust the work you have put in.'
    )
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

INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes)
SELECT 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18', v.n, v.t, v.o,
  'Nutrition: ' || v.nu || E'\n\nRecovery: ' || v.re || E'\n\nCoaching lesson: ' || v.cl
FROM (VALUES
 (1,'Foundation','Establish a repeatable routine and build comfort in all three disciplines.','Eat regular balanced meals. Water is usually enough for short, easy sessions.','Keep the first week deliberately light. Prioritise sleep and notice how your body responds.','Consistency beats intensity. The first goal is to make training repeatable.'),
 (2,'Foundation','Add a little training time while keeping every session controlled.','Include carbohydrate before longer sessions and a normal meal with protein afterwards.','Keep strength light and controlled. Do not add sessions to make up missed training.','An easy effort should let you speak in full sentences.'),
 (3,'Foundation','Build consistency and begin extending easy endurance.','For the longer ride, practice small regular sips and a familiar carbohydrate snack.','Keep the Sunday run easy after the longer ride. Rest if fatigue changes your movement.','Frequency is introduced gradually. Comfortable movement matters more than pace.'),
 (4,'Aerobic Development','Consolidate the routine and keep the long sessions comfortable.','Practice fuelling on the longer ride and finish with a normal recovery meal.','Use this week to consolidate. Review sleep, soreness and motivation before building again.','Finish the first month feeling more confident, not exhausted.'),
 (5,'Aerobic Development','Introduce longer controlled bike and run efforts.','Begin taking carbohydrate on rides approaching 90 minutes. Use familiar foods and drinks.','Leave enough time between demanding sessions and avoid heavy strength work.','Structured efforts should feel controlled, not like a test.'),
 (6,'Aerobic Development','Extend aerobic endurance without compromising recovery.','Practice a simple ride fuelling routine and note what sits comfortably.','Keep easy days easy and protect Friday as a complete rest day.','Build duration before adding more intensity.'),
 (7,'Recovery','Reduce training load and absorb the first development block.','Eat normally; do not restrict food because training volume is lower.','Use the reduced load to catch up on sleep and let soreness settle.','Recovery is part of the plan, not lost progress.'),
 (8,'Endurance Build','Return to building with a longer weekend and consistent quality.','Start practicing 30-45 g carbohydrate per hour on longer rides, adjusting to tolerance.','Keep the brick optional and very easy. Remove it first if fatigue accumulates.','The first minutes off the bike can feel unusual. Relax and let the stride settle.'),
 (9,'Endurance Build','Build sustained endurance and develop repeatable interval rhythm.','Test a familiar pre-ride breakfast and fuel regularly during the long ride.','Avoid adding extra running. Keep the long run relaxed after the bike.','Repeatable fuelling is a skill; practice it before race day.'),
 (10,'Endurance Build','Extend the long ride and run while keeping quality controlled.','Continue practicing regular carbohydrate and fluid intake during longer rides.','Prioritise sleep after the longest weekend sessions and keep Friday fully off.','Controlled consistency is more useful than isolated hard sessions.'),
 (11,'Recovery','Reduce volume and let the body absorb the endurance block.','Eat normally and keep meals balanced while volume is reduced.','Reduce optional work and allow the body to recover fully.','You adapt during recovery, not just during training.'),
 (12,'Race Specific','Begin practicing race effort, fuelling and longer steady work.','Begin using the breakfast and fuelling approach you expect to use on race day.','Race-specific sessions are purposeful; keep all other training easy.','Practice the process, not just the pace.'),
 (13,'Race Specific','Build race-specific endurance and improve control under fatigue.','Use familiar carbohydrate sources during the long ride and record what works.','Do not add missed training or extra intensity when tired.','Strong race execution begins with patient training.'),
 (14,'Race Specific','Complete a key race-specific week with a long ride and long run.','Fuel the long ride as a rehearsal: timing, amounts and fluids should be familiar.','Protect recovery after the key weekend. Watch for persistent soreness or poor sleep.','A long session is successful when you finish in control.'),
 (15,'Race Specific','Final major build week. Execute the plan; do not test yourself.','Keep fuelling familiar. Do not introduce new products during the final build week.','Keep easy days genuinely easy and protect Friday rest.','This is the final major race-specific week. Execute the plan; do not test yourself.'),
 (16,'Taper','Reduce volume while keeping familiar movement and short controlled efforts.','Eat familiar meals and maintain normal hydration. Avoid experimenting.','Shorter sessions should leave you feeling better. Take extra rest when needed.','The fitness work is largely done. Freshness is now the priority.'),
 (17,'Taper','Reduce load further, protect freshness and prepare race logistics.','Maintain regular meals and familiar foods. Do not under-fuel because training is reduced.','Keep the week calm, sleep well and prepare equipment early.','Arrive calm and organised. Trust the work already completed.'),
 (18,'Race Week | 70.3','Keep the week light, protect your legs and arrive ready to enjoy race day.','Use your practiced race nutrition plan. Eat a familiar breakfast and fuel early on the bike.','No strength training. Follow event instructions, travel calmly and prioritise sleep.','Start conservatively, stay steady, and enjoy the achievement.')
) AS v(n, t, o, nu, re, cl)
ON CONFLICT (product_id, week_number) DO NOTHING;
