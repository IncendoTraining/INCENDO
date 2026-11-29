/*
# Weekly coaching lesson, nutrition and recovery advice for the remaining plans

1. Purpose
- Extends the Coaching Lesson / Nutrition / Recovery weekly cards (added in migration 0055
  for the 4-week starter plan) to the three other active paid plans: Beginner 70.3 24-week,
  Beginner 70.3 18-week, and Triathlon Foundations 12-week (54 weeks total).
- The IRONMAN 70.3 Durban 30-week plan is excluded: it was already archived
  (is_active = false) in migration 0020 and is not part of the active plan library.

2. Modified data
- `training_weeks.coaching_lesson`, `.nutrition_advice`, `.recovery_advice`: populated for
  all weeks of the three plans above. The content already existed, combined as plain text
  inside `block_notes` (seeded in migrations 0025/0028, 0033/0038 and 0041) in the exact
  "Nutrition: ... / Recovery: ... / Coaching lesson: ..." structure the new columns expect;
  this migration splits that same text into the three dedicated columns with no wording
  changes.
- `training_weeks.block_notes`: cleared to NULL for these same weeks. `Week.tsx` renders
  `block_notes` as its own card ahead of the new three-card block, so leaving it set would
  duplicate every week's advice on screen — the same bug fixed for the starter plan in
  migration 0058.

3. Security
- No changes to RLS, policies or grants. These are existing nullable columns already
  readable by any query selecting '*' from `training_weeks` under the plan's existing
  SELECT policy.

4. Notes
- No code changes needed: `src/pages/Week.tsx` already renders these three fields
  generically for any plan whose weeks have them set (built in migration 0055).
*/

-- Beginner 70.3 24-week (24 weeks)
UPDATE public.training_weeks SET
  coaching_lesson = 'Consistency beats intensity. The first goal is to make training repeatable.',
  nutrition_advice = 'Eat regular balanced meals. Water is usually enough for short, easy sessions.',
  recovery_advice = 'Keep the first week deliberately light. Prioritise sleep and notice how your body responds.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 1;
UPDATE public.training_weeks SET
  coaching_lesson = 'An easy effort should let you speak in full sentences.',
  nutrition_advice = 'Eat a carbohydrate-containing meal before training when needed. Include protein and carbohydrate afterwards.',
  recovery_advice = 'Keep strength light and controlled. Do not add sessions to make up missed training.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 2;
UPDATE public.training_weeks SET
  coaching_lesson = 'Frequency is introduced gradually. Comfortable movement matters more than pace.',
  nutrition_advice = 'For the longer ride, practice small regular sips and a familiar carbohydrate snack.',
  recovery_advice = 'Keep the Sunday run very easy after the longer ride. Rest if fatigue changes your movement.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 3;
UPDATE public.training_weeks SET
  coaching_lesson = 'Finish the first month feeling more confident, not exhausted.',
  nutrition_advice = 'Practice fuelling on the longer ride and finish with a normal recovery meal.',
  recovery_advice = 'Use this week to consolidate. Review sleep, soreness and motivation before building again.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 4;
UPDATE public.training_weeks SET
  coaching_lesson = 'A consistent week is more valuable than one standout session.',
  nutrition_advice = 'Introduce a small carbohydrate snack during the longer ride if needed.',
  recovery_advice = 'Keep strength controlled and leave space between the more demanding sessions.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 5;
UPDATE public.training_weeks SET
  coaching_lesson = 'Build duration before adding more intensity.',
  nutrition_advice = 'Practice 30-45 g carbohydrate per hour on rides approaching or exceeding 90 minutes, adjusting to tolerance.',
  recovery_advice = 'Keep runs easy and use walk breaks whenever useful.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 6;
UPDATE public.training_weeks SET
  coaching_lesson = 'Finish long sessions feeling in control, not depleted.',
  nutrition_advice = 'Use a familiar breakfast and stay on top of hydration before the long ride.',
  recovery_advice = 'If fatigue accumulates, remove optional work first and protect the rest day.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 7;
UPDATE public.training_weeks SET
  coaching_lesson = 'Recovery is part of the plan, not lost progress.',
  nutrition_advice = 'Eat normally; do not restrict food because training volume is lower.',
  recovery_advice = 'Reduce strength to one light session or skip it. Keep Friday fully off.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 8;
UPDATE public.training_weeks SET
  coaching_lesson = 'The first minutes off the bike can feel unusual. Relax and let the stride settle.',
  nutrition_advice = 'Begin practicing a simple fuelling routine on rides longer than 90 minutes.',
  recovery_advice = 'Keep the brick optional and very easy. Avoid turning it into a pace test.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 9;
UPDATE public.training_weeks SET
  coaching_lesson = 'Steady effort should feel controlled, not like a time trial.',
  nutrition_advice = 'Test a familiar race-day breakfast on the weekend and note how it feels.',
  recovery_advice = 'Keep the Thursday run conversational and avoid hard running on tired legs.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 10;
UPDATE public.training_weeks SET
  coaching_lesson = 'Longer sessions are an opportunity to rehearse patience and consistency.',
  nutrition_advice = 'Practice taking fuel at regular intervals rather than waiting until you feel hungry.',
  recovery_advice = 'Protect the rest day and keep the easy run genuinely easy.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 11;
UPDATE public.training_weeks SET
  coaching_lesson = 'Confidence comes from repeatable sessions, not one maximal effort.',
  nutrition_advice = 'Build towards 45-60 g carbohydrate per hour on longer rides if comfortably tolerated.',
  recovery_advice = 'Use the recovery week rhythm to absorb the second base block; do not add missed work.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 12;
UPDATE public.training_weeks SET
  coaching_lesson = 'Quality is measured by control and repeatability, not by how hard the session feels.',
  nutrition_advice = 'Practice taking fuel early on the bike and keep the approach simple and familiar.',
  recovery_advice = 'Keep the interval work controlled. Extra easy recovery is more useful than forcing pace.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 13;
UPDATE public.training_weeks SET
  coaching_lesson = 'A short race-effort segment should feel smooth and sustainable.',
  nutrition_advice = 'Use the longer ride to rehearse bottle access and regular fuelling.',
  recovery_advice = 'Keep the day after the long ride light and shorten the run if your stride changes.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 14;
UPDATE public.training_weeks SET
  coaching_lesson = 'Practice transitions calmly; do not chase speed in training.',
  nutrition_advice = 'Practice the fuelling schedule you intend to use on your 70.3 bike leg.',
  recovery_advice = 'Keep the brick jog optional and easy. Prioritise sleep after the long ride.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 15;
UPDATE public.training_weeks SET
  coaching_lesson = 'A recovery week allows the previous work to take effect.',
  nutrition_advice = 'Eat normally and maintain regular carbohydrate intake during this lower-volume week.',
  recovery_advice = 'Reduce strength load and let accumulated fatigue settle before the next block.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 16;
UPDATE public.training_weeks SET
  coaching_lesson = 'Race-specific work should build confidence, not leave you exhausted.',
  nutrition_advice = 'Start fuelling early on the bike and practice the products you already know.',
  recovery_advice = 'Keep the run intervals controlled and recover easily between repetitions.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 17;
UPDATE public.training_weeks SET
  coaching_lesson = 'Learn what a sustainable race effort feels like before race day.',
  nutrition_advice = 'Practice your planned race fuelling at realistic intervals during the long ride.',
  recovery_advice = 'Keep the long run easy. Reduce duration if recovery is poor.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 18;
UPDATE public.training_weeks SET
  coaching_lesson = 'The aim is to finish this peak week strong and healthy.',
  nutrition_advice = 'Practice your exact drink, gel or food plan during the longest ride.',
  recovery_advice = 'Prioritise sleep and take the day after the long sessions seriously.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 19;
UPDATE public.training_weeks SET
  coaching_lesson = 'The goal is to arrive at the taper fit, confident and healthy.',
  nutrition_advice = 'Keep carbohydrate intake appropriate to the workload; do not under-fuel key sessions.',
  recovery_advice = 'This is a demanding week. Do not add extra training beyond the plan.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 20;
UPDATE public.training_weeks SET
  coaching_lesson = 'This is the final race-specific week. Execute the plan; do not test yourself.',
  nutrition_advice = 'Keep fuelling consistent and familiar. Do not introduce new products during the final race-specific week.',
  recovery_advice = 'Maintain the quality sessions but protect easy days and Friday rest.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 21;
UPDATE public.training_weeks SET
  coaching_lesson = 'You cannot gain meaningful endurance by cramming training now.',
  nutrition_advice = 'Continue familiar fuelling on the longer ride and maintain normal meals.',
  recovery_advice = 'Start trimming overall load while keeping sleep and easy movement consistent.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 22;
UPDATE public.training_weeks SET
  coaching_lesson = 'Arrive calm, organised and rested. The fitness work is already done.',
  nutrition_advice = 'Eat familiar meals, maintain normal hydration and avoid experimenting.',
  recovery_advice = 'Short sessions should leave you feeling better. Take extra rest when needed.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 23;
UPDATE public.training_weeks SET
  coaching_lesson = 'Start conservatively, stay steady, and enjoy the achievement.',
  nutrition_advice = 'Use your practiced race nutrition plan. Eat a familiar breakfast and fuel early on the bike.',
  recovery_advice = 'No strength training. Follow event instructions, travel calmly and prioritise sleep.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02' AND week_number = 24;

-- Beginner 70.3 18-week (18 weeks)
UPDATE public.training_weeks SET
  coaching_lesson = 'Consistency beats intensity. The first goal is to make training repeatable.',
  nutrition_advice = 'Eat regular balanced meals. Water is usually enough for short, easy sessions.',
  recovery_advice = 'Keep the first week deliberately light. Prioritise sleep and notice how your body responds.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 1;
UPDATE public.training_weeks SET
  coaching_lesson = 'An easy effort should let you speak in full sentences.',
  nutrition_advice = 'Include carbohydrate before longer sessions and a normal meal with protein afterwards.',
  recovery_advice = 'Keep strength light and controlled. Do not add sessions to make up missed training.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 2;
UPDATE public.training_weeks SET
  coaching_lesson = 'Frequency is introduced gradually. Comfortable movement matters more than pace.',
  nutrition_advice = 'For the longer ride, practice small regular sips and a familiar carbohydrate snack.',
  recovery_advice = 'Keep the Sunday run easy after the longer ride. Rest if fatigue changes your movement.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 3;
UPDATE public.training_weeks SET
  coaching_lesson = 'Finish the first month feeling more confident, not exhausted.',
  nutrition_advice = 'Practice fuelling on the longer ride and finish with a normal recovery meal.',
  recovery_advice = 'Use this week to consolidate. Review sleep, soreness and motivation before building again.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 4;
UPDATE public.training_weeks SET
  coaching_lesson = 'Structured efforts should feel controlled, not like a test.',
  nutrition_advice = 'Begin taking carbohydrate on rides approaching 90 minutes. Use familiar foods and drinks.',
  recovery_advice = 'Leave enough time between demanding sessions and avoid heavy strength work.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 5;
UPDATE public.training_weeks SET
  coaching_lesson = 'Build duration before adding more intensity.',
  nutrition_advice = 'Practice a simple ride fuelling routine and note what sits comfortably.',
  recovery_advice = 'Keep easy days easy and protect Friday as a complete rest day.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 6;
UPDATE public.training_weeks SET
  coaching_lesson = 'Recovery is part of the plan, not lost progress.',
  nutrition_advice = 'Eat normally; do not restrict food because training volume is lower.',
  recovery_advice = 'Use the reduced load to catch up on sleep and let soreness settle.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 7;
UPDATE public.training_weeks SET
  coaching_lesson = 'The first minutes off the bike can feel unusual. Relax and let the stride settle.',
  nutrition_advice = 'Start practicing 30-45 g carbohydrate per hour on longer rides, adjusting to tolerance.',
  recovery_advice = 'Keep the brick optional and very easy. Remove it first if fatigue accumulates.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 8;
UPDATE public.training_weeks SET
  coaching_lesson = 'Repeatable fuelling is a skill; practice it before race day.',
  nutrition_advice = 'Test a familiar pre-ride breakfast and fuel regularly during the long ride.',
  recovery_advice = 'Avoid adding extra running. Keep the long run relaxed after the bike.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 9;
UPDATE public.training_weeks SET
  coaching_lesson = 'Controlled consistency is more useful than isolated hard sessions.',
  nutrition_advice = 'Continue practicing regular carbohydrate and fluid intake during longer rides.',
  recovery_advice = 'Prioritise sleep after the longest weekend sessions and keep Friday fully off.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 10;
UPDATE public.training_weeks SET
  coaching_lesson = 'You adapt during recovery, not just during training.',
  nutrition_advice = 'Eat normally and keep meals balanced while volume is reduced.',
  recovery_advice = 'Reduce optional work and allow the body to recover fully.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 11;
UPDATE public.training_weeks SET
  coaching_lesson = 'Practice the process, not just the pace.',
  nutrition_advice = 'Begin using the breakfast and fuelling approach you expect to use on race day.',
  recovery_advice = 'Race-specific sessions are purposeful; keep all other training easy.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 12;
UPDATE public.training_weeks SET
  coaching_lesson = 'Strong race execution begins with patient training.',
  nutrition_advice = 'Use familiar carbohydrate sources during the long ride and record what works.',
  recovery_advice = 'Do not add missed training or extra intensity when tired.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 13;
UPDATE public.training_weeks SET
  coaching_lesson = 'A long session is successful when you finish in control.',
  nutrition_advice = 'Fuel the long ride as a rehearsal: timing, amounts and fluids should be familiar.',
  recovery_advice = 'Protect recovery after the key weekend. Watch for persistent soreness or poor sleep.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 14;
UPDATE public.training_weeks SET
  coaching_lesson = 'This is the final major race-specific week. Execute the plan; do not test yourself.',
  nutrition_advice = 'Keep fuelling familiar. Do not introduce new products during the final build week.',
  recovery_advice = 'Keep easy days genuinely easy and protect Friday rest.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 15;
UPDATE public.training_weeks SET
  coaching_lesson = 'The fitness work is largely done. Freshness is now the priority.',
  nutrition_advice = 'Eat familiar meals and maintain normal hydration. Avoid experimenting.',
  recovery_advice = 'Shorter sessions should leave you feeling better. Take extra rest when needed.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 16;
UPDATE public.training_weeks SET
  coaching_lesson = 'Arrive calm and organised. Trust the work already completed.',
  nutrition_advice = 'Maintain regular meals and familiar foods. Do not under-fuel because training is reduced.',
  recovery_advice = 'Keep the week calm, sleep well and prepare equipment early.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 17;
UPDATE public.training_weeks SET
  coaching_lesson = 'Start conservatively, stay steady, and enjoy the achievement.',
  nutrition_advice = 'Use your practiced race nutrition plan. Eat a familiar breakfast and fuel early on the bike.',
  recovery_advice = 'No strength training. Follow event instructions, travel calmly and prioritise sleep.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND week_number = 18;

-- Triathlon Foundations 12-week (12 weeks)
UPDATE public.training_weeks SET
  coaching_lesson = 'Your first goal is simply to try all three disciplines. Relaxed consistency comes before fitness.',
  nutrition_advice = 'Eat regular meals and drink water throughout the day. No special training products are needed.',
  recovery_advice = 'Keep the first week light. Notice how you feel the day after each session and protect your rest days.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 1;
UPDATE public.training_weeks SET
  coaching_lesson = 'RPE 2-3 should feel easy. You should be able to speak in full sentences.',
  nutrition_advice = 'Include carbohydrate in your normal meals and a source of protein across the day. Drink regularly.',
  recovery_advice = 'Leave a day between harder-feeling activities. If your legs feel unusually heavy, shorten the next session.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 2;
UPDATE public.training_weeks SET
  coaching_lesson = 'Frequency is introduced gradually. A short session that you can repeat is more useful than a long session that leaves you exhausted.',
  nutrition_advice = 'Have a normal meal with carbohydrate and protein after training. Bring water for your bike ride.',
  recovery_advice = 'You now have two swims. Keep Friday short and easy, and allow extra rest if you are still learning the water.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 3;
UPDATE public.training_weeks SET
  coaching_lesson = 'A weekly routine should fit your life. Choose training times you can realistically repeat.',
  nutrition_advice = 'For sessions around 45 min, water and normal meals are generally enough. Eat regularly across the day.',
  recovery_advice = 'Keep the strength movements controlled. Mild muscle awareness is normal; pain or altered movement is not.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 4;
UPDATE public.training_weeks SET
  coaching_lesson = 'Skill is built by repeating simple movements with attention. You do not need to make every session harder.',
  nutrition_advice = 'Eat a normal carbohydrate-containing meal before training if you are hungry. Include protein after the session.',
  recovery_advice = 'Keep Sunday truly easy. If Wednesday or Saturday caused lingering fatigue, take the day off.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 5;
UPDATE public.training_weeks SET
  coaching_lesson = 'Progress is personal. Repeating a week is a sensible way to build confidence.',
  nutrition_advice = 'Build the habit of eating a balanced meal after training. Keep a water bottle available through the day.',
  recovery_advice = 'Review the first six weeks. If the progression has felt too quick, repeat Weeks 4-6 before moving on.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 6;
UPDATE public.training_weeks SET
  coaching_lesson = 'Recovery is part of learning to train. The easier week helps you absorb the routine.',
  nutrition_advice = 'Continue regular meals and hydration. There is no need to reduce food because this is a lighter training week.',
  recovery_advice = 'This is a consolidation week. Prioritise sleep and take additional rest if you need it.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 7;
UPDATE public.training_weeks SET
  coaching_lesson = 'You are developing repeatability. The aim is to finish the week feeling that you can train again next week.',
  nutrition_advice = 'Have a normal meal or snack before the longer bike ride and bring water. Eat a balanced meal afterwards.',
  recovery_advice = 'The second short run/walk is optional. Keep at least one full rest day and do not add missed sessions.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 8;
UPDATE public.training_weeks SET
  coaching_lesson = 'Good technique is repeatable technique. Keep the movement smooth rather than trying to make it look powerful.',
  nutrition_advice = 'For longer sessions, carry water. A familiar snack is fine if you are hungry; avoid experimenting with products.',
  recovery_advice = 'Keep strength controlled and stop before fatigue affects technique. Sleep and regular meals support adaptation.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 9;
UPDATE public.training_weeks SET
  coaching_lesson = 'Confidence grows when you can repeat the basics calmly. You do not need to compare your progress with anyone else.',
  nutrition_advice = 'Keep meals regular. Include carbohydrate and protein in your normal recovery meal after the longer ride.',
  recovery_advice = 'You have built several weeks of consistency. If tired, shorten the optional Sunday session first.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 10;
UPDATE public.training_weeks SET
  coaching_lesson = 'A good training routine is one you can sustain. There is no need to make every week bigger.',
  nutrition_advice = 'Eat enough to support your activity, including on lighter days. Keep hydration consistent.',
  recovery_advice = 'Use the lighter week to catch up on sleep and address any lingering aches before progressing.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 11;
UPDATE public.training_weeks SET
  coaching_lesson = 'You have built a foundation. The next step is to keep learning, stay consistent and enjoy being part of triathlon.',
  nutrition_advice = 'Keep the habits that have worked: regular meals, water and a balanced recovery meal after training.',
  recovery_advice = 'Take an easy day after the final week and reflect on how your body has adapted. Rest is still important.',
  block_notes = NULL
WHERE product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND week_number = 12;
