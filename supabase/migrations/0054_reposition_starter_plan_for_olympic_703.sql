/*
  # Reposition the 4-Week Starter Plan as a genuine first step toward an
    Olympic-distance or 70.3 triathlon

  1. Plain-English explanation
     The plan previously described itself as a short "try us out" sampler that
     explicitly told athletes NOT to expect race readiness from it, and gave no
     race-distance context anywhere (no Olympic/70.3 swim-bike-run distances,
     no pacing tied to a goal race). This migration rewrites the product
     description, guidance (effort guide, safety, nutrition, completion
     screen), all 4 week objectives/block notes, and all 20 sessions' titles,
     durations and coach notes so the plan reads as a safe, sensible first
     block for someone training toward their first Olympic or 70.3 distance
     race — while staying a 4-week, single (non-branched) track appropriate
     as a free on-ramp, consistent with the user's decision to keep this a
     4-week plan rather than extend it, and not split it into separate
     Olympic/70.3 tracks.

  2. What changed
     - products.description / intro: now names Olympic-distance and 70.3 as
       the plan's destination races.
     - products.guidance: effort_guide reworded with race-pacing language;
       safety/nutrition tips reference race-day practice; completion screen
       now frames this plan as "lap one" of the race build rather than a
       trial, and names Olympic/70.3-specific next steps.
     - products.guidance.pdf_extras: added (same pattern as migration 0036)
       describing what the full PDF guide covers beyond the day-by-day view.
     - training_weeks: objectives and block_notes rewritten to reference
       race-day skills (sighting, aero position, pacing, brick legs, race
       week taper) building toward Olympic/70.3.
     - training_sessions: titles, main_set and coach_notes rewritten with
       slightly increased, race-relevant volume (swim distances closer to
       Olympic-distance swim legs, continuous running introduced earlier,
       bike sessions include race-position practice) and two brick sessions
       instead of one, while keeping total weekly volume realistic for a
       true beginner (still well under full Olympic/70.3 training loads).
       Durations only increase modestly; no session becomes unsafe for a
       beginner.
     - products.disciplines: unchanged (Swim, Bike, Run, Strength, Recovery).

  3. Notes
     - Idempotent: every statement is a plain UPDATE keyed by fixed id, so
       re-running this file is a no-op change (same values re-applied).
     - No schema or security changes. No sessions added or removed; the
       existing 20 training_sessions rows and 4 training_weeks rows are
       updated in place, preserving all ids so user progress/completions
       keep working unchanged.
     - The PDF itself (training-pdfs bucket, path already set on the product
       row) must be uploaded separately via Supabase Storage — this
       migration does not and cannot upload a file.
*/

-- Product-level description, intro and guidance
UPDATE public.products
SET description = 'A four-week on-ramp built for beginners training toward their first Olympic-distance or 70.3 (half Ironman) triathlon. You will establish a consistent swim-bike-run routine, learn correct training intensity, practice race-day skills like bricks and fueling, and finish ready to step up into a full race-build plan.',
    intro = 'Built for beginner triathletes with an Olympic-distance or 70.3 race on the calendar (or in mind), people new to structured triathlon training, and anyone who wants to build a safe, consistent base before committing to a full race-specific plan.',
    guidance = $json${
      "banner_title": "FREE 4-WEEK STARTER PLAN",
      "effort_guide": [
        {"rpe": "2–3", "feel": "Very easy / easy", "talk": "Comfortable full sentences — your race-day easy pace lives here"},
        {"rpe": "4", "feel": "Steady but controlled", "talk": "Full sentences, breathing deeper — close to a sustainable Olympic/70.3 race effort"},
        {"rpe": "5+", "feel": "Too hard for this block", "talk": "Ease off or take a walk break — save this effort for race-specific training later"}
      ],
      "safety": [
        "Never swim open water alone. Swim with qualified supervision in lifeguarded conditions, and practice sighting (lifting your eyes to spot a landmark) the way you would on race day.",
        "Use a safe cycling route, maintained bike and helmet. Only practice one-handed bottle handling and your aero/race position once you can do so safely.",
        "Stop for pain that worsens or alters your movement. Rest when ill or unusually fatigued — pushing through now costs you training weeks later in a race build.",
        "If you miss a session, do not cram it. Rest days are part of the plan, not optional extras."
      ],
      "nutrition": [
        "Eat regular meals with carbohydrate, protein, healthy fats, fruit and vegetables. Carbohydrate supports training and is the fuel you will rely on in an Olympic/70.3 race.",
        "For sessions over about 60–90 minutes, practice fueling rather than waiting until you feel depleted — this is the exact skill you will need on race day. Start modestly (roughly 30–45 g carbohydrate/hour) and adjust to tolerance.",
        "Drink to thirst; adapt to heat and humidity. Avoid overdrinking.",
        "Sleep consistently, keep easy sessions easy and take the rest day seriously — recovery is what lets you absorb the next block of race training.",
        "No special supplement is required for this four-week block. Practice with familiar foods and drinks — never try something new on race day."
      ],
      "completion": {
        "headline": "You have completed lap one of your Olympic/70.3 journey.",
        "message": "If you completed the month consistently, you have built the foundation every Olympic-distance and 70.3 athlete needs: a reliable swim-bike-run routine, correct easy-effort pacing, and two bricks under your belt. This is real progress toward race day, not just a trial — but a full race build still requires more structured volume, open-water skill work and a progressive taper.",
        "next_step": "Move into a full Olympic-distance or 70.3 training plan matched to your race date and current fitness. Do not skip ahead simply because you completed this block — a proper race build gives your body time to adapt safely to the demands of race day.",
        "longer_includes": [
          "Gradual weekly progression toward your specific race distance, with scheduled recovery weeks.",
          "Swim technique, supervised open-water skills and race-pace swim sets.",
          "Bike handling, endurance, race-position and fueling practice at Olympic/70.3 distance.",
          "Progressive run endurance, race-pace work and regular brick sessions.",
          "Race-specific equipment, nutrition, pacing and transition rehearsal, plus a taper into race week."
        ],
        "cta": "Explore your Olympic-distance or 70.3 training plan"
      },
      "pdf_extras": [
        "A full week-by-week overview you can print or save, including every session in one place.",
        "An illustrated guide to swim sighting, aero/race position on the bike and brick-run pacing.",
        "A race-week checklist to use when you move on to your full Olympic/70.3 build.",
        "A simple gear checklist for your first Olympic-distance or 70.3 race."
      ],
      "disclaimer": "This free plan is general educational content, not individual coaching or medical advice. Exercise and open-water swimming carry risks. Use a plan appropriate to your fitness, follow safety instructions and modify or stop training when needed. Results are not guaranteed."
    }$json$::jsonb
WHERE id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01';

-- Week 1
UPDATE public.training_weeks
SET objectives = 'Build the swim-bike-run habit every Olympic/70.3 athlete needs. Keep effort easy and finish each session with energy left — this week is about showing up, not pace.',
    block_notes = '2 hr 55 min to 3 hr 30 min (excluding optional strength/walk)'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000001';

-- Week 2
UPDATE public.training_weeks
SET objectives = 'Repeat familiar sessions and make a small, controlled increase in swim and run volume. Do not increase speed and duration together — consistency beats intensity this early in a race build.',
    block_notes = '3 hr 25 min to 4 hr 00 min (excluding optional strength/walk)'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000002';

-- Week 3
UPDATE public.training_weeks
SET objectives = 'Add your first continuous (non-walk-break) run and a second brick session, so your legs start learning the bike-to-run transition you will face on Olympic/70.3 race day. Keep all sessions sustainable.',
    block_notes = '4 hr 05 min to 4 hr 40 min (excluding optional strength/walk)'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000003';

-- Week 4
UPDATE public.training_weeks
SET objectives = 'A slightly lighter week to absorb the first three weeks, the same rhythm you will use before race day in a full taper. Keep frequency but reduce total time and finish feeling fresh and ready for your next training block.',
    block_notes = 'About 2 hr 45 min (excluding optional strength/mobility)'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000004';

-- ===== Week 1 sessions =====
UPDATE public.training_sessions SET
  title = 'Swim — relaxed technique',
  main_set = E'5 min easy warm-up.\n6 × 25 m relaxed swim (rest 20–30 sec).\n4 × 25 m focusing on long, relaxed exhalation underwater.\n1 × 25 m practicing sighting: lift your eyes forward every 4–6 strokes to spot a landmark, the way you will in open water on race day.\n5 min easy cool-down.\n\nAdjust distances to your pool; rest whenever technique slips.',
  coach_notes = 'Skill first: calm breathing, relaxed movement and your first taste of sighting — a core Olympic/70.3 open-water skill.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000001001';

UPDATE public.training_sessions SET
  title = 'Bike — easy aerobic + race-position check',
  duration_min = 50,
  main_set = E'10 min easy warm-up.\n25 min comfortable aerobic riding (RPE 2–4/10).\n5 × 30 sec smooth higher-cadence spinning with 90 sec easy between.\n5 min in your aero/race position (hands on the drops or bars, flat back) if comfortable and safe — just to start getting familiar with it.\n5 min cool-down.',
  coach_notes = 'Keep it conversational. The short race-position practice is about familiarity, not speed.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000001002';

UPDATE public.training_sessions SET
  title = 'Run/walk + optional strength',
  main_set = E'5 min brisk walk.\nRepeat 6 × (2 min easy jog + 2 min walk).\n5 min easy walk to finish.\n\nOptional strength (15 min): sit-to-stand, calf raises, hip hinge and dead bug, 2 easy sets.',
  coach_notes = 'Use the walk breaks from the start. Jog only at a pace you can control — this pace is the seed of your future Olympic/70.3 run leg.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000001003';

UPDATE public.training_sessions SET
  title = 'Bike — steady endurance',
  main_set = E'10 min easy.\n40 min steady easy ride on a safe route.\n10 min cool-down.\n\nPractice drinking from a bottle only if safe and familiar — the same skill you will need mid-race.',
  coach_notes = 'Choose a safe route and practice awareness, braking and predictable riding.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000001005';

UPDATE public.training_sessions SET
  coach_notes = 'Recovery is training too — it is what lets this week''s work turn into fitness.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000001006';

-- ===== Week 2 sessions =====
UPDATE public.training_sessions SET
  title = 'Swim — drills + light endurance',
  main_set = E'5 min easy.\n8 × 25 m relaxed swimming with 20–30 sec rest.\n4 × 25 m drill choice (side-kick balance, fingertip drag or catch-up only if comfortable).\n2 × 50 m continuous, steady-easy — your longest continuous swim yet.\n5 min easy cool-down.',
  coach_notes = 'Rest generously. Drills should help — not make you tense. The 50 m reps start building the continuous swimming an Olympic/70.3 swim leg demands.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000002001';

UPDATE public.training_sessions SET
  title = 'Bike — aerobic + cadence',
  main_set = E'10 min warm-up.\n30 min easy aerobic riding.\n6 × 30 sec cadence lift (smooth, not sprinting) with 90 sec easy.\n5 min cool-down.',
  coach_notes = 'Stay seated, relaxed and in control. RPE 2–4.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000002002';

UPDATE public.training_sessions SET
  title = 'Run/walk + optional strength',
  main_set = E'5 min brisk walk.\nRepeat 7 × (2 min easy jog + 2 min walk).\n2 min easy walk to finish.\n\nOptional strength (20 min): squat/sit-to-stand, step-up, calf raise, row, side plank (2 controlled sets).',
  coach_notes = 'If breathing gets uncomfortable, slow down or extend the walk.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000002003';

UPDATE public.training_sessions SET
  title = 'Bike — longer ride with steady efforts',
  main_set = E'10 min easy.\n50 min comfortable aerobic ride. During the middle, practice 4 × 2 min slightly firmer steady effort (RPE 4–5) with 3 min easy between — close to a realistic Olympic/70.3 bike-leg effort.\n10 min cool-down.',
  coach_notes = 'The firm efforts are controlled, not intervals to exhaustion. Skip them if tired.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000002005';

UPDATE public.training_sessions SET
  coach_notes = 'Check how you feel before starting the next week — week 3 steps things up slightly.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000002006';

-- ===== Week 3 sessions =====
UPDATE public.training_sessions SET
  title = 'Swim — steady-easy endurance',
  main_set = E'5 min easy.\n4 × 25 m relaxed.\n6 × 50 m steady-easy (rest 20–40 sec, shorten distance if needed).\n1 × 100 m continuous, easy — roughly a tenth of an Olympic-distance swim leg, just to feel it.\n4 × 25 m focus on quiet breathing and smooth strokes.\n5 min cool-down.',
  coach_notes = 'The goal is repeatable swimming — not racing the clock. That 100 m continuous swim is a small milestone toward race distance.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000003001';

UPDATE public.training_sessions SET
  title = 'Bike — controlled endurance',
  main_set = E'10 min easy.\n35 min comfortable aerobic riding.\n5 × 1 min steady cadence with 2 min easy between.\n5 min cool-down.',
  coach_notes = 'Keep effort controlled; ride safely and avoid traffic risks.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000003002';

UPDATE public.training_sessions SET
  title = 'Run — first continuous run + optional strength',
  duration_min = 35,
  main_set = E'5 min brisk walk warm-up.\n15 min continuous easy jog — your first run with no walk breaks. If you need to walk, that is fine; just keep the overall effort easy.\n5 min walk cool-down.\n\nOptional strength (20 min): 2 sets each of sit-to-stand/squat, hip hinge, step-up, calf raise, row, dead bug.',
  coach_notes = 'This is the first time you are asked to run continuously. Go slower than feels natural — finishing easy matters far more than pace.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000003003';

UPDATE public.training_sessions SET
  title = 'Brick #1 — bike + run off the bike',
  duration_min = 95,
  main_set = E'Bike (80 min): 10 min easy, 60 min steady conversational ride, 10 min cool-down.\nTransition calmly — this is a skill in itself for race day.\nThen 15 min easy run/walk (1 min jog / 1 min walk).',
  coach_notes = 'Brick: expect your legs to feel different off the bike — this is completely normal and is exactly why Olympic/70.3 athletes practice bricks. Start slower than you think.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000003005';

UPDATE public.training_sessions SET
  coach_notes = 'Notice sleep, mood, soreness and appetite — these tell you more about readiness than any watch.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000003006';

-- ===== Week 4 sessions =====
UPDATE public.training_sessions SET
  title = 'Swim — easy, technique-led',
  main_set = E'5 min easy.\n6 × 25 m relaxed.\n4 × 25 m focus on breathing, body position and sighting.\n5 min easy cool-down.',
  coach_notes = 'Keep the session calm and technique-led — a lighter touch before your next training block, same as a race-week swim.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000004001';

UPDATE public.training_sessions SET
  title = 'Bike — relaxed spin',
  main_set = E'10 min easy.\n25 min steady relaxed cycling.\n4 × 30 sec smooth cadence lift with 90 sec easy.\n5 min cool-down.',
  coach_notes = 'No hard efforts this week — this is the same "legs fresh" feeling you will protect in race week.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000004002';

UPDATE public.training_sessions SET
  title = 'Run/walk + optional mobility',
  main_set = E'5 min brisk walk.\nRepeat 6 × (2 min easy jog + 2 min walk).\n1 min easy walk to finish.\n\nOptional gentle mobility (10–15 min).',
  coach_notes = 'If anything feels sore or unusually heavy, walk or rest.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000004003';

UPDATE public.training_sessions SET
  title = 'Brick #2 — bike + run off the bike',
  duration_min = 65,
  main_set = E'Bike (45 min): 10 min easy, 25 min comfortable aerobic ride, 10 min cool-down.\nTransition calmly, just as you practiced in week 3.\nThen 10 min easy run/walk (1 min jog / 1 min walk).',
  coach_notes = 'A shorter, easier second brick to finish the block — by now the bike-to-run feeling should be a little more familiar.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000004005';

UPDATE public.training_sessions SET
  coach_notes = 'Celebrate consistency, not pace or distance — you have just completed lap one toward your Olympic or 70.3 race.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000004006';
