/*
# Seed: Beginner Triathlon – 4 Week Starter Plan (free)

1. New data
- One free product (fixed id b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01, slug `beginner-triathlon-4-week-starter`)
  with category, level, disciplines, guidance (effort guide, safety, nutrition, completion screen
  copy, disclaimer) and a private PDF guide path in the `training-pdfs` bucket.
- 4 training weeks (title, purpose, approximate time, reflection questions).
- 20 training sessions (Tue, Wed, Thu, Sat, Sun each week). day_of_week: 0 = Monday.

2. Notes
- Fixed ids + ON CONFLICT DO NOTHING keep this safe to re-run and reproducible on a fresh database.
- Not tied to any race, event, date or location.
*/

INSERT INTO products (id, slug, name, description, intro, duration_weeks, category, level, access_type, price_cents, disciplines, pdf_storage_path, is_active, guidance)
VALUES (
  'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01',
  'beginner-triathlon-4-week-starter',
  'Beginner Triathlon – 4 Week Starter Plan',
  'A four-week introduction to structured triathlon training designed to help beginners establish a routine, become comfortable with swimming, cycling and running, understand training intensity, and build consistency without overtraining.',
  'Built for beginner triathletes, people new to structured triathlon training, athletes wanting to develop a consistent training habit, and anyone who wants to try Incendo coaching before committing to a longer plan.',
  4, 'Beginner Triathlon', 'Beginner', 'free', 0,
  ARRAY['Swim','Bike','Run','Recovery'],
  'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01/beginner-triathlon-4-week-starter-guide.pdf',
  true,
  $json${
    "effort_guide": [
      {"rpe": "2–3", "feel": "Very easy / easy", "talk": "Comfortable full sentences"},
      {"rpe": "4", "feel": "Steady but controlled", "talk": "Full sentences, breathing deeper"},
      {"rpe": "5+", "feel": "Too hard for most of this sample", "talk": "Ease off or take a walk break"}
    ],
    "safety": [
      "Never swim open water alone. Swim with qualified supervision in lifeguarded conditions.",
      "Use a safe cycling route, maintained bike and helmet. Do not practise bottle handling until you can do so safely.",
      "Stop for pain that worsens or alters your movement. Rest when ill or unusually fatigued.",
      "If you miss a session, do not cram it. Rest days are part of the plan."
    ],
    "nutrition": [
      "Eat regular meals with carbohydrate, protein, healthy fats, fruit and vegetables. Carbohydrate supports training.",
      "For sessions over about 60–90 minutes, practise fuelling rather than waiting until you feel depleted. Start modestly (roughly 30–45 g carbohydrate/hour) and adjust to tolerance.",
      "Drink to thirst; adapt to heat and humidity. Avoid overdrinking.",
      "Sleep consistently, keep easy sessions easy and take the rest day seriously.",
      "No supplement is required for this four-week sample. Practise with familiar foods and drink."
    ],
    "completion": {
      "headline": "You've built your starting routine.",
      "message": "If you completed the month consistently, you have built a starting routine—not race readiness. The next block should gradually increase training time, add more structured swimming and cycling, extend your long ride and run/walk, introduce bricks, and include planned recovery weeks.",
      "next_step": "Choose a longer programme based on your current fitness and how you felt during these four weeks. Do not skip ahead simply because you completed the sample. A longer runway gives you time to build healthy, durable fitness.",
      "longer_includes": [
        "Gradual weekly progression and scheduled recovery.",
        "Swim technique and supervised open-water skills.",
        "Bike handling, endurance and fuelling practice.",
        "Progressive run/walk endurance and brick sessions.",
        "Race-specific equipment, nutrition, pacing and transition rehearsal."
      ],
      "cta": "Explore your next Incendo plan"
    },
    "disclaimer": "This free plan is general educational content, not individual coaching or medical advice. Exercise and open-water swimming carry risks. Use a plan appropriate to your fitness, follow safety instructions and modify or stop training when needed. Results are not guaranteed."
  }$json$::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO training_weeks (id, product_id, week_number, title, objectives, target_hours, block_notes, check_in_questions) VALUES
('b7e4a1c2-0000-4000-9000-000000000001','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01',1,'Start Simple',
 'Build the habit of moving in all three disciplines. Keep effort easy and finish each session with energy left.',
 3.1,'2 hr 50 min to 3 hr 20 min (excluding optional strength/walk)',
 '["Did I keep the easy sessions easy?","Did I complete the sessions without forcing them?","How were my sleep, energy and soreness?","What is one thing I learned this week?"]'),
('b7e4a1c2-0000-4000-9000-000000000002','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01',2,'Repeat & Build Confidence',
 'Repeat familiar sessions and make a small increase. Do not increase speed and duration together.',
 3.5,'3 hr 15 min to 3 hr 45 min (excluding optional strength/walk)',
 '["Did I keep the easy sessions easy?","Did I complete the sessions without forcing them?","How were my sleep, energy and soreness?","What is one thing I learned this week?"]'),
('b7e4a1c2-0000-4000-9000-000000000003','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01',3,'Gentle Endurance',
 'Add a little time to the aerobic work and practise fueling for longer training. Keep all sessions sustainable.',
 4.1,'3 hr 50 min to 4 hr 20 min (excluding optional strength/walk)',
 '["Did I keep the easy sessions easy?","Did I complete the sessions without forcing them?","How were my sleep, energy and soreness?","What is one thing I learned this week?"]'),
('b7e4a1c2-0000-4000-9000-000000000004','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01',4,'Consolidate',
 'A slightly lighter week to absorb the first three weeks. Keep frequency but reduce total time and finish feeling fresh.',
 2.6,'About 2 hr 35 min (excluding optional strength/mobility)',
 '["Did I keep the easy sessions easy?","Did I complete the sessions without forcing them?","How were my sleep, energy and soreness?","What is one thing I learned this week?"]')
ON CONFLICT (id) DO NOTHING;

INSERT INTO training_sessions (id, product_id, week_id, week_number, day_of_week, sport, title, duration_min, intensity, main_set, coach_notes, sort_order) VALUES
-- Week 1
('b7e4a1c2-0000-4000-8000-000000001001','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000001',1,1,'swim','Swim',35,'Easy, skill-focused',
 E'5 min easy warm-up.\n6 × 25 m relaxed swim (rest 20–30 sec).\n4 × 25 m focusing on long, relaxed exhalation underwater.\n5 min easy cool-down.\n\nAdjust distances to your pool; rest whenever technique slips.',
 'Skill first: calm breathing and relaxed movement.',1),
('b7e4a1c2-0000-4000-8000-000000001002','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000001',1,2,'bike','Bike',45,'RPE 2–4/10',
 E'10 min easy warm-up.\n25 min comfortable aerobic riding (RPE 2–4/10).\n5 × 30 sec smooth higher-cadence spinning with 90 sec easy between.\n5 min cool-down.',
 'Keep it conversational. Smooth pedal strokes, no hard surges.',2),
('b7e4a1c2-0000-4000-8000-000000001003','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000001',1,3,'run','Run/walk + optional strength',30,'Easy, controlled',
 E'5 min brisk walk.\nRepeat 6 × (2 min easy jog + 2 min walk).\n5 min easy walk to finish.\n\nOptional strength (15 min): sit-to-stand, calf raises, hip hinge and dead bug, 2 easy sets.',
 'Use the walk breaks from the start. Jog only at a pace you can control.',3),
('b7e4a1c2-0000-4000-8000-000000001005','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000001',1,5,'bike','Bike',60,'Steady easy',
 E'10 min easy.\n40 min steady easy ride on a safe route.\n10 min cool-down.\n\nPractise drinking from a bottle only if safe and familiar.',
 'Choose a safe route and practise awareness, braking and predictable riding.',4),
('b7e4a1c2-0000-4000-8000-000000001006','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000001',1,6,'recovery','Optional easy walk',25,'Very easy',
 E'Optional easy walk, 20–30 min.\nTake a relaxed walk or rest. This is optional and should not create fatigue.',
 'Recovery is training too.',5),
-- Week 2
('b7e4a1c2-0000-4000-8000-000000002001','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000002',2,1,'swim','Swim',40,'Easy, skill-focused',
 E'5 min easy.\n8 × 25 m relaxed swimming with 20–30 sec rest.\n4 × 25 m drill choice (side-kick balance, fingertip drag or catch-up only if comfortable).\n5 min easy cool-down.',
 'Rest generously. Drills should help—not make you tense.',1),
('b7e4a1c2-0000-4000-8000-000000002002','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000002',2,2,'bike','Bike',50,'RPE 2–4',
 E'10 min warm-up.\n30 min easy aerobic riding.\n6 × 30 sec cadence lift (smooth, not sprinting) with 90 sec easy.\n5 min cool-down.',
 'Stay seated, relaxed and in control. RPE 2–4.',2),
('b7e4a1c2-0000-4000-8000-000000002003','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000002',2,3,'run','Run/walk + optional strength',35,'Easy, controlled',
 E'5 min brisk walk.\nRepeat 7 × (2 min easy jog + 2 min walk).\n2 min easy walk to finish.\n\nOptional strength (20 min): squat/sit-to-stand, step-up, calf raise, row, side plank (2 controlled sets).',
 'If breathing gets uncomfortable, slow down or extend the walk.',3),
('b7e4a1c2-0000-4000-8000-000000002005','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000002',2,5,'bike','Bike',70,'Easy with RPE 4–5 efforts',
 E'10 min easy.\n50 min comfortable aerobic ride. During the middle, practise 4 × 2 min slightly firmer steady effort (RPE 4–5) with 3 min easy between.\n10 min cool-down.',
 'The firm efforts are controlled, not intervals to exhaustion. Skip them if tired.',4),
('b7e4a1c2-0000-4000-8000-000000002006','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000002',2,6,'recovery','Recovery walk or rest',25,'Very easy',
 E'20–30 min walk or rest.\nChoose rest or an easy walk. Gentle mobility is optional.',
 'Check how you feel before starting the next week.',5),
-- Week 3
('b7e4a1c2-0000-4000-8000-000000003001','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000003',3,1,'swim','Swim',45,'Steady-easy',
 E'5 min easy.\n4 × 25 m relaxed.\n6 × 50 m steady-easy (rest 20–40 sec, shorten distance if needed).\n4 × 25 m focus on quiet breathing and smooth strokes.\n5 min cool-down.',
 'The goal is repeatable swimming—not racing the clock.',1),
('b7e4a1c2-0000-4000-8000-000000003002','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000003',3,2,'bike','Bike',55,'Controlled',
 E'10 min easy.\n35 min comfortable aerobic riding.\n5 × 1 min steady cadence with 2 min easy between.\n5 min cool-down.',
 'Keep effort controlled; ride safely and avoid traffic risks.',2),
('b7e4a1c2-0000-4000-8000-000000003003','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000003',3,3,'run','Run/walk + optional strength',40,'Easy, controlled',
 E'5 min brisk walk.\nRepeat 8 × (2 min jog + 2 min walk).\n3 min cool-down walk.\n\nOptional strength (20 min): 2 sets each of sit-to-stand/squat, hip hinge, step-up, calf raise, row, dead bug.',
 'Use a jog/walk rhythm that leaves you feeling capable of another repetition.',3),
('b7e4a1c2-0000-4000-8000-000000003005','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000003',3,5,'brick','Bike + brick run/walk',90,'Conversational',
 E'Bike (80 min): 10 min easy, 60 min steady conversational ride, 10 min cool-down.\nTransition calmly.\nThen 10 min easy run/walk (1 min jog / 1 min walk).',
 'Brick: expect legs to feel different. Start slower than you think.',4),
('b7e4a1c2-0000-4000-8000-000000003006','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000003',3,6,'recovery','Recovery walk or rest',25,'Very easy',
 E'20–30 min easy walk or rest.\nChoose rest or a relaxed walk. If fatigue is accumulating, take complete rest.',
 'Notice sleep, mood, soreness and appetite.',5),
-- Week 4
('b7e4a1c2-0000-4000-8000-000000004001','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000004',4,1,'swim','Swim',35,'Easy, technique-led',
 E'5 min easy.\n6 × 25 m relaxed.\n4 × 25 m focus on breathing and body position.\n5 min easy cool-down.',
 'Keep the session calm and technique-led.',1),
('b7e4a1c2-0000-4000-8000-000000004002','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000004',4,2,'bike','Bike',40,'Relaxed',
 E'10 min easy.\n25 min steady relaxed cycling.\n4 × 30 sec smooth cadence lift with 90 sec easy.\n5 min cool-down.',
 'No hard efforts this week.',2),
('b7e4a1c2-0000-4000-8000-000000004003','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000004',4,3,'run','Run/walk + optional mobility',30,'Easy',
 E'5 min brisk walk.\nRepeat 6 × (2 min easy jog + 2 min walk).\n1 min easy walk to finish.\n\nOptional gentle mobility (10–15 min).',
 'If anything feels sore or unusually heavy, walk or rest.',3),
('b7e4a1c2-0000-4000-8000-000000004005','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000004',4,5,'bike','Bike',55,'Comfortable',
 E'10 min easy.\n35 min comfortable aerobic ride.\n10 min cool-down.',
 'Finish feeling like you could have continued.',4),
('b7e4a1c2-0000-4000-8000-000000004006','b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01','b7e4a1c2-0000-4000-9000-000000000004',4,6,'rest','Rest day',NULL,'Full rest',
 E'Take a full rest day.\nReflect on what went well and choose one habit to carry into the next training block.',
 'Celebrate consistency, not pace or distance.',5)
ON CONFLICT (id) DO NOTHING;
