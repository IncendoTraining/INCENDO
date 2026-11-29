/*
# Seed the Beginner 70.3 weeks (part 1 of 4)

1. Purpose
- Loads the 24 weeks of the Beginner 70.3 programme so it uses the same week-by-week
  layout as the free starter plan. All text is copied exactly from the supplied PDF.

2. Modified tables
- `training_sessions`: the sport check now also allows `race` (used for race day).
- `training_weeks`: 24 rows for the Beginner 70.3 product (phase title, weekly purpose,
  nutrition / recovery / coaching lesson notes).

3. Security
- No changes to RLS, policies or grants.

4. Notes
1. Idempotent: weeks use ON CONFLICT DO NOTHING; constraint is only replaced if it lacks `race`.
2. The product id is the fixed id used throughout the Beginner 70.3 24-week plan's
   migrations. A placeholder row is inserted first (name only) so the foreign key
   below is satisfiable regardless of migration order; migration 0028 upserts the
   full product data (name, pricing, guidance, etc.) onto this same row.
*/

INSERT INTO products (id, name)
VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 'BEGINNER 70.3 – 24-WEEK TRAINING PLAN')
ON CONFLICT (id) DO NOTHING;

DO $$
DECLARE cname text;
BEGIN
  SELECT conname INTO cname FROM pg_constraint
  WHERE conrelid='public.training_sessions'::regclass AND contype='c'
    AND pg_get_constraintdef(oid) LIKE '%sport%' AND pg_get_constraintdef(oid) NOT LIKE '%race%';
  IF cname IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.training_sessions DROP CONSTRAINT %I', cname);
    ALTER TABLE public.training_sessions ADD CONSTRAINT training_sessions_sport_check
      CHECK (sport IN ('swim','bike','run','strength','recovery','rest','brick','race'));
  END IF;
END $$;

INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 1, 'Foundation', 'Establish a manageable routine and introduce relaxed movement in all three disciplines.', 'Nutrition: Eat regular balanced meals. Water is usually enough for short, easy sessions.

Recovery: Keep the first week deliberately light. Prioritise sleep and notice how your body responds.

Coaching lesson: Consistency beats intensity. The first goal is to make training repeatable.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 2, 'Foundation', 'Repeat the routine and add a small amount of relaxed swimming, riding and run/walk time.', 'Nutrition: Eat a carbohydrate-containing meal before training when needed. Include protein and carbohydrate afterwards.

Recovery: Keep strength light and controlled. Do not add sessions to make up missed training.

Coaching lesson: An easy effort should let you speak in full sentences.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 3, 'Foundation', 'Introduce a short second run while keeping all training comfortable.', 'Nutrition: For the longer ride, practice small regular sips and a familiar carbohydrate snack.

Recovery: Keep the Sunday run very easy after the longer ride. Rest if fatigue changes your movement.

Coaching lesson: Frequency is introduced gradually. Comfortable movement matters more than pace.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 4, 'Foundation', 'Consolidate the first block and finish with controlled, repeatable sessions.', 'Nutrition: Practice fuelling on the longer ride and finish with a normal recovery meal.

Recovery: Use this week to consolidate. Review sleep, soreness and motivation before building again.

Coaching lesson: Finish the first month feeling more confident, not exhausted.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 5, 'Aerobic Base 1', 'Build repeatable weekly frequency and extend the long ride.', 'Nutrition: Introduce a small carbohydrate snack during the longer ride if needed.

Recovery: Keep strength controlled and leave space between the more demanding sessions.

Coaching lesson: A consistent week is more valuable than one standout session.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 6, 'Aerobic Base 1', 'Extend aerobic time and make the second run more comfortable.', 'Nutrition: Practice 30-45 g carbohydrate per hour on rides approaching or exceeding 90 minutes, adjusting to tolerance.

Recovery: Keep runs easy and use walk breaks whenever useful.

Coaching lesson: Build duration before adding more intensity.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 7, 'Aerobic Base 1', 'Complete the first sustained week with three swims and a little more running frequency.', 'Nutrition: Use a familiar breakfast and stay on top of hydration before the long ride.

Recovery: If fatigue accumulates, remove optional work first and protect the rest day.

Coaching lesson: Finish long sessions feeling in control, not depleted.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 8, 'Recovery', 'Reduce volume and absorb the first base block.', 'Nutrition: Eat normally; do not restrict food because training volume is lower.

Recovery: Reduce strength to one light session or skip it. Keep Friday fully off.

Coaching lesson: Recovery is part of the plan, not lost progress.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 9, 'Aerobic Base 2', 'Return to building and add a short, easy brick run.', 'Nutrition: Begin practicing a simple fuelling routine on rides longer than 90 minutes.

Recovery: Keep the brick optional and very easy. Avoid turning it into a pace test.

Coaching lesson: The first minutes off the bike can feel unusual. Relax and let the stride settle.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 10, 'Aerobic Base 2', 'Increase long-ride endurance and introduce controlled steady cycling.', 'Nutrition: Test a familiar race-day breakfast on the weekend and note how it feels.

Recovery: Keep the Thursday run conversational and avoid hard running on tired legs.

Coaching lesson: Steady effort should feel controlled, not like a time trial.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 11, 'Aerobic Base 2', 'Develop longer aerobic sessions and improve swim continuity.', 'Nutrition: Practice taking fuel at regular intervals rather than waiting until you feel hungry.

Recovery: Protect the rest day and keep the easy run genuinely easy.

Coaching lesson: Longer sessions are an opportunity to rehearse patience and consistency.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 12, 'Aerobic Base 2', 'Consolidate the second base block and improve confidence with longer sessions.', 'Nutrition: Build towards 45-60 g carbohydrate per hour on longer rides if comfortably tolerated.

Recovery: Use the recovery week rhythm to absorb the second base block; do not add missed work.

Coaching lesson: Confidence comes from repeatable sessions, not one maximal effort.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 13, 'Build 1', 'Introduce small amounts of structured bike and run work while keeping most training easy.', 'Nutrition: Practice taking fuel early on the bike and keep the approach simple and familiar.

Recovery: Keep the interval work controlled. Extra easy recovery is more useful than forcing pace.

Coaching lesson: Quality is measured by control and repeatability, not by how hard the session feels.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 14, 'Build 1', 'Extend the long ride and practice short race-effort segments on the bike.', 'Nutrition: Use the longer ride to rehearse bottle access and regular fuelling.

Recovery: Keep the day after the long ride light and shorten the run if your stride changes.

Coaching lesson: A short race-effort segment should feel smooth and sustainable.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 15, 'Build 1', 'Build confidence with longer aerobic work and a slightly longer brick.', 'Nutrition: Practice the fuelling schedule you intend to use on your 70.3 bike leg.

Recovery: Keep the brick jog optional and easy. Prioritise sleep after the long ride.

Coaching lesson: Practice transitions calmly; do not chase speed in training.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 16, 'Recovery', 'Reduce training load before the final race-specific build.', 'Nutrition: Eat normally and maintain regular carbohydrate intake during this lower-volume week.

Recovery: Reduce strength load and let accumulated fatigue settle before the next block.

Coaching lesson: A recovery week allows the previous work to take effect.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 17, 'Build 2 | Race Specific', 'Begin race-specific practice with controlled bike pacing, sharper swim work and short brick running.', 'Nutrition: Start fuelling early on the bike and practice the products you already know.

Recovery: Keep the run intervals controlled and recover easily between repetitions.

Coaching lesson: Race-specific work should build confidence, not leave you exhausted.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 18, 'Build 2 | Race Specific', 'Extend race-specific bike endurance and practice consistent fuelling.', 'Nutrition: Practice your planned race fuelling at realistic intervals during the long ride.

Recovery: Keep the long run easy. Reduce duration if recovery is poor.

Coaching lesson: Learn what a sustainable race effort feels like before race day.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 19, 'Build 2 | Race Specific', 'Reach the biggest endurance week with a longer run and confident swim rhythm.', 'Nutrition: Practice your exact drink, gel or food plan during the longest ride.

Recovery: Prioritise sleep and take the day after the long sessions seriously.

Coaching lesson: The aim is to finish this peak week strong and healthy.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 20, 'Build 2 | Race Specific', 'Consolidate race-specific endurance while keeping the key sessions controlled.', 'Nutrition: Keep carbohydrate intake appropriate to the workload; do not under-fuel key sessions.

Recovery: This is a demanding week. Do not add extra training beyond the plan.

Coaching lesson: The goal is to arrive at the taper fit, confident and healthy.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 21, 'Race Specific', 'Complete the final race-specific week; keep quality controlled and avoid adding extra work.', 'Nutrition: Keep fuelling consistent and familiar. Do not introduce new products during the final race-specific week.

Recovery: Maintain the quality sessions but protect easy days and Friday rest.

Coaching lesson: This is the final race-specific week. Execute the plan; do not test yourself.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 22, 'Race Specific | Reduced Load', 'Make the first modest reduction in volume while retaining familiar race-specific rhythm.', 'Nutrition: Continue familiar fuelling on the longer ride and maintain normal meals.

Recovery: Start trimming overall load while keeping sleep and easy movement consistent.

Coaching lesson: You cannot gain meaningful endurance by cramming training now.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 23, 'Taper', 'Reduce training volume, retain easy movement and prepare equipment and race logistics.', 'Nutrition: Eat familiar meals, maintain normal hydration and avoid experimenting.

Recovery: Short sessions should leave you feeling better. Take extra rest when needed.

Coaching lesson: Arrive calm, organised and rested. The fitness work is already done.') ON CONFLICT (product_id, week_number) DO NOTHING;
INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes) VALUES ('c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02', 24, 'Race Week | 70.3', 'Keep the week light, protect your legs and arrive at Sunday ready to enjoy your first 70.3.', 'Nutrition: Use your practiced race nutrition plan. Eat a familiar breakfast and fuel early on the bike.

Recovery: No strength training. Follow event instructions, travel calmly and prioritise sleep.

Coaching lesson: Start conservatively, stay steady, and enjoy the achievement.') ON CONFLICT (product_id, week_number) DO NOTHING;
