/*
# Triathlon Foundations – 12-week starter pack (product + weeks)

1. New data
- `products`: paid plan "TRIATHLON FOUNDATIONS – 12-WEEK STARTER PACK" (R950) with fixed id
  c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12 and slug `triathlon-foundations-12-week`, set up like the
  other paid plans: subtitle, description, intro, audience, what's included and guidance
  (safety, nutrition, effort guide, completion message, disclaimer, PDF extras).
- `training_weeks`: 12 rows with phase (Explore, Establish, Develop, Consolidate), weekly purpose
  and nutrition / recovery / coaching lesson notes copied from the supplied PDF.

2. Security
- No changes to tables, policies or grants.

3. Notes
1. Idempotent: product uses ON CONFLICT (id) DO NOTHING; weeks use ON CONFLICT DO NOTHING.
*/

INSERT INTO products (
  id, slug, name, subtitle, description, intro, duration_weeks, category, level,
  access_type, price_cents, disciplines, purchase_url, preview_images, audience, included,
  guidance, is_active
) VALUES (
  'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12',
  'triathlon-foundations-12-week',
  'TRIATHLON FOUNDATIONS – 12-WEEK STARTER PACK',
  'Start where you are. Swim, bike, run, strength and recover with confidence.',
  'This 12-week programme is designed to help you begin your triathlon journey with confidence. It is not a race-preparation plan. The goal is to become more comfortable in the water, develop basic bike skills, build a sustainable run/walk routine and discover how the three disciplines fit together. You do not need to be fast or experienced. You do need to progress patiently and listen to your body.',
  'The sessions are a guide, not a test. Keep easy work easy, take breaks whenever needed and do not make up missed sessions. Friday is a second swim from Week 3 onwards; if you are not ready for two swims, repeat the earlier week or keep Friday as rest. Sunday sessions are optional and should only be added when you are recovering well.',
  12,
  'Beginner Triathlon',
  'Beginner',
  'paid',
  95000,
  ARRAY['Swim','Bike','Run','Strength','Recovery'],
  'https://incendotraining.com',
  '{}',
  ARRAY[
    'People who are curious about triathlon or new to structured swim-bike-run training',
    'Anyone returning to regular activity who wants a simple, supportive introduction to the sport',
    'Athletes without outdoor riding access – a stationary bike works for every ride',
    'You do not need to enter an event to benefit from this programme'
  ],
  ARRAY[
    '12 weeks of gentle, progressive swim, bike, run/walk, strength and recovery training',
    'Detailed instructions for every session – sets, durations, rest and effort targets',
    'A coach''s cue for every session',
    'Four clear phases: Explore, Establish, Develop and Consolidate',
    'Planned lighter weeks to absorb the routine',
    'RPE effort guide with a simple talk test',
    'How to train each discipline: swim, bike, run and strength',
    'Weekly nutrition, recovery and coaching lessons',
    'Your next steps and a final word from INCENDO'
  ],
  jsonb_build_object(
    'banner_title', 'Triathlon Foundations',
    'disclaimer', 'This programme is general educational coaching guidance and is not an individualised medical or training prescription. It cannot account for your medical history, injury status, technique, environment, equipment or personal response to exercise. Adapt sessions to your ability and conditions, and seek qualified medical or coaching advice where appropriate. Open-water swimming carries risk and must never be undertaken alone. Local road rules, pool guidance and safety instructions always take precedence.',
    'pdf_extras', jsonb_build_array(
      'How to train each discipline: swim, bike, run and strength',
      'Your next steps: review, keep learning and choose what comes after the 12 weeks'
    ),
    'safety', jsonb_build_array(
      'The programme assumes you can comfortably walk and undertake basic low-intensity activity. If you are starting from no exercise background, have a medical condition, current pain or an injury, seek appropriate professional advice before beginning.',
      'Adapt sessions to your current ability, available equipment and access to a safe pool or riding environment. It is always acceptable to shorten a session or take extra rest.',
      'Swim in a pool or supervised environment and never swim open water alone.',
      'Use a helmet and a safe, maintained bike. Follow road rules and avoid riding in conditions beyond your ability.',
      'Stop exercising and seek appropriate help for chest pain, faintness, unusual shortness of breath, severe symptoms or concerning pain.'
    ),
    'nutrition', jsonb_build_array(
      'Eat regular balanced meals with carbohydrate, protein, healthy fats, fruit and vegetables.',
      'Drink water regularly and bring fluids for longer or hot sessions.',
      'A normal meal or snack containing carbohydrate and protein after training is usually sufficient.',
      'Prioritise sleep, easy days and regular meals. There is no need for sports supplements or race-fuelling products for this starter programme.'
    ),
    'effort_guide', jsonb_build_array(
      jsonb_build_object('rpe','2','feel','Very easy','talk','Very comfortable. Breathing is relaxed.'),
      jsonb_build_object('rpe','3','feel','Easy aerobic','talk','You can speak in full sentences without difficulty.'),
      jsonb_build_object('rpe','4','feel','Steady and controlled','talk','Breathing is deeper, but you can still speak in full sentences.')
    ),
    'completion', jsonb_build_object(
      'headline', 'A final word from INCENDO',
      'message', 'Every triathlete starts somewhere. Be patient with the process, celebrate small improvements and remember that consistency is built one session at a time. Keep showing up, keep learning and enjoy your journey.'
    )
  ),
  true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO training_weeks (product_id, week_number, title, objectives, block_notes)
SELECT 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12', v.n, v.t, v.o,
  'Nutrition: ' || v.nu || E'\n\nRecovery: ' || v.re || E'\n\nCoaching lesson: ' || v.cl
FROM (VALUES
 (1,'Explore','Meet the three disciplines and make your first sessions relaxed and manageable.','Eat regular meals and drink water throughout the day. No special training products are needed.','Keep the first week light. Notice how you feel the day after each session and protect your rest days.','Your first goal is simply to try all three disciplines. Relaxed consistency comes before fitness.'),
 (2,'Explore','Repeat the routine and learn how easy effort should feel in each discipline.','Include carbohydrate in your normal meals and a source of protein across the day. Drink regularly.','Leave a day between harder-feeling activities. If your legs feel unusually heavy, shorten the next session.','RPE 2-3 should feel easy. You should be able to speak in full sentences.'),
 (3,'Explore','Add a short second swim and keep building confidence without rushing the progression.','Have a normal meal with carbohydrate and protein after training. Bring water for your bike ride.','You now have two swims. Keep Friday short and easy, and allow extra rest if you are still learning the water.','Frequency is introduced gradually. A short session that you can repeat is more useful than a long session that leaves you exhausted.'),
 (4,'Establish','Settle into a weekly rhythm and make the run/walk and bike sessions more familiar.','For sessions around 45 min, water and normal meals are generally enough. Eat regularly across the day.','Keep the strength movements controlled. Mild muscle awareness is normal; pain or altered movement is not.','A weekly routine should fit your life. Choose training times you can realistically repeat.'),
 (5,'Establish','Build a little more time in the water and on the bike while keeping the run easy.','Eat a normal carbohydrate-containing meal before training if you are hungry. Include protein after the session.','Keep Sunday truly easy. If Wednesday or Saturday caused lingering fatigue, take the day off.','Skill is built by repeating simple movements with attention. You do not need to make every session harder.'),
 (6,'Establish','Consolidate the first six weeks and make the sessions feel more predictable.','Build the habit of eating a balanced meal after training. Keep a water bottle available through the day.','Review the first six weeks. If the progression has felt too quick, repeat Weeks 4-6 before moving on.','Progress is personal. Repeating a week is a sensible way to build confidence.'),
 (7,'Develop','Use a lighter week to absorb training and check that the routine remains manageable.','Continue regular meals and hydration. There is no need to reduce food because this is a lighter training week.','This is a consolidation week. Prioritise sleep and take additional rest if you need it.','Recovery is part of learning to train. The easier week helps you absorb the routine.'),
 (8,'Develop','Return to gradual progression and build a little more comfort in the pool and on the bike.','Have a normal meal or snack before the longer bike ride and bring water. Eat a balanced meal afterwards.','The second short run/walk is optional. Keep at least one full rest day and do not add missed sessions.','You are developing repeatability. The aim is to finish the week feeling that you can train again next week.'),
 (9,'Develop','Continue building endurance gently and practice simple bike and swim skills.','For longer sessions, carry water. A familiar snack is fine if you are hungry; avoid experimenting with products.','Keep strength controlled and stop before fatigue affects technique. Sleep and regular meals support adaptation.','Good technique is repeatable technique. Keep the movement smooth rather than trying to make it look powerful.'),
 (10,'Consolidate','Bring the skills together and maintain a routine that feels sustainable.','Keep meals regular. Include carbohydrate and protein in your normal recovery meal after the longer ride.','You have built several weeks of consistency. If tired, shorten the optional Sunday session first.','Confidence grows when you can repeat the basics calmly. You do not need to compare your progress with anyone else.'),
 (11,'Consolidate','Use a slightly lighter week to review your progress and keep the routine enjoyable.','Eat enough to support your activity, including on lighter days. Keep hydration consistent.','Use the lighter week to catch up on sleep and address any lingering aches before progressing.','A good training routine is one you can sustain. There is no need to make every week bigger.'),
 (12,'Consolidate','Finish with confidence, reflect on what you have learned and choose your next step.','Keep the habits that have worked: regular meals, water and a balanced recovery meal after training.','Take an easy day after the final week and reflect on how your body has adapted. Rest is still important.','You have built a foundation. The next step is to keep learning, stay consistent and enjoy being part of triathlon.')
) AS v(n, t, o, nu, re, cl)
ON CONFLICT (product_id, week_number) DO NOTHING;
