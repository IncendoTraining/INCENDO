/*
  # Add a Coaching Lesson, Nutrition Advice and Recovery Advice to each week

  1. Plain-English explanation
     Henri asked for a coaching lesson, nutrition advice and recovery advice for
     each of the 4 starter-plan weeks, to appear both in the app (on the Week
     page) and in the plan's PDF guide. There was nowhere to store this kind of
     week-level teaching content distinct from the existing `objectives` (a
     short purpose statement) and `block_notes` (a time estimate), so this adds
     three new nullable text columns to `training_weeks` and seeds them for the
     4 Beginner Triathlon starter-plan weeks (product id
     b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01). Nullable so every other plan's
     weeks are completely unaffected.

  2. Schema changes
     - training_weeks.coaching_lesson (text, nullable): one teachable concept
       for the week, written as a short lesson rather than a repeat of the
       day-by-day session instructions.
     - training_weeks.nutrition_advice (text, nullable): that week's nutrition
       focus, building progressively (daily habits -> race-day fueling
       practice -> hydration/heat -> tapering nutrition).
     - training_weeks.recovery_advice (text, nullable): that week's recovery
       focus, building toward the habits used in race week.

  3. Security
     No grant or policy changes. These are plain text columns on a table that
     already has the correct RLS policies and grants from earlier migrations
     (authenticated: SELECT only, via migration 0046; admin-only writes).

  4. Notes
     - Idempotent: plain UPDATEs keyed by fixed id; re-running is a no-op.
     - No existing column, row or user progress is affected.
*/

ALTER TABLE public.training_weeks
  ADD COLUMN IF NOT EXISTS coaching_lesson text,
  ADD COLUMN IF NOT EXISTS nutrition_advice text,
  ADD COLUMN IF NOT EXISTS recovery_advice text;

-- Week 1 — Start Simple
UPDATE public.training_weeks
SET coaching_lesson = 'Why "easy" is the most important word in this plan: every Olympic-distance and 70.3 athlete''s training is built on a foundation of truly easy sessions — roughly 80% of your week should feel conversational. Going too hard on easy days is the single most common beginner mistake, and it is why this week''s sessions all ask for RPE 2–4. If you finish a session and could have kept going, you did it right.',
    nutrition_advice = 'Focus on regular, balanced meals this week rather than anything race-specific. Carbohydrate, protein, healthy fats, fruit and vegetables at each meal gives your body what it needs to adapt to this new training load. There is no need to change anything for sessions under an hour — just eat normally and consistently.',
    recovery_advice = 'Protect your sleep this week above everything else. Your body does its adaptation — getting fitter — while you rest, not while you train. Aim for a consistent bedtime and take the Monday rest day fully seriously: no "just a quick session" to make up for a missed day.'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000001';

-- Week 2 — Repeat & Build Confidence
UPDATE public.training_weeks
SET coaching_lesson = 'Consistency beats intensity. This week repeats familiar sessions with only a small bump in volume — not speed. Many beginners want to go faster as soon as a session starts feeling easy; resist that urge here. The goal of an Olympic/70.3 base block is showing up reliably week after week, not any single standout session.',
    nutrition_advice = 'Start practicing fueling during your longer bike session (the 70-minute ride). For anything over about 60–90 minutes, begin eating something small and familiar during the session rather than waiting until you feel hungry or depleted — a banana, a few dates or a sports gel are all fine starting points. This is a skill you are training, just like your legs.',
    recovery_advice = 'Pay attention to how your body responds to the small volume increase this week. Mild tiredness is normal; soreness that limits your movement or fatigue that does not lift after a night''s sleep is not. If you notice either, take an extra easy day rather than pushing through — one cautious day now protects your whole month.'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000002';

-- Week 3 — Gentle Endurance
UPDATE public.training_weeks
SET coaching_lesson = 'Meet the brick session. "Brick" training — cycling directly into running — is one of the most race-specific skills in triathlon, because your legs feel genuinely different (often heavy or wobbly) in the first few minutes off the bike. The only way to get comfortable with that feeling is to practice it, which is exactly what this week''s longer bike-to-run session does. Expect it to feel strange the first time; that is the whole point.',
    nutrition_advice = 'This week''s brick session is your first real opportunity to rehearse full race-day fueling: eating on the bike, then noticing how your stomach handles running afterward. Keep it simple and familiar — this is not the week to try a new product or a new amount. Note what worked so you can repeat it in future sessions.',
    recovery_advice = 'Your longest session of the block is this week, so plan your recovery around it: prioritise a proper night''s sleep the evening before and after, and treat the Sunday recovery walk or rest day as non-negotiable. If you are unusually tired going into the brick session, it is better to push it a day than to force it while run down.'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000003';

-- Week 4 — Consolidate
UPDATE public.training_weeks
SET coaching_lesson = 'This is a taper week — a deliberate, planned reduction in training to let your body absorb everything you have built over the first three weeks. Tapering is not laziness; it is a trained skill every Olympic/70.3 athlete uses in the week before a race. Pay attention to how "fresh legs" feels this week, because recognising and trusting that feeling before race day is part of becoming a confident racer.',
    nutrition_advice = 'With training volume lower this week, there is no need to eat more — if anything, let your appetite guide portion size naturally. Keep using the same fueling approach that worked for you in week 3''s brick session during this week''s second brick, so it becomes a repeatable habit rather than a one-off experiment.',
    recovery_advice = 'Use this lighter week to catch up on anything you let slide in the first three weeks — sleep, stretching, seeing a physio if something has been nagging. Finishing this block feeling fresh (not exhausted) is the correct outcome; if you still feel tired by Sunday, that is useful information for how you pace your next, longer training block.'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000004';
