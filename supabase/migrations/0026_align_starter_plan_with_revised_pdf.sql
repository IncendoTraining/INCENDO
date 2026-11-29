/*
# Align Beginner 4-Week Starter Plan with revised PDF

1. Spelling
  - "practise" -> "practice" and "fuelling" -> "fueling" across the starter plan's
    sessions, week objectives and guidance (safety, nutrition, completion copy).
2. Coaching note
  - Week 3 Tuesday swim coaching note now reads
    "The goal is to keep good form and technique—not race the clock."
3. Monday rest days
  - Adds a Monday REST DAY session (day_of_week 0, sport 'rest') to each of the 4 weeks,
    with fixed ids b7e4a1c2-0000-4000-8000-00000000W000.
4. Week 4 time estimate wording aligned with weeks 1-3.

Notes
  1. No sessions or completions are removed; existing rows are only text-updated.
  2. Idempotent: replacements are no-ops on re-run and inserts use ON CONFLICT DO NOTHING.
  3. No schema or security changes.
*/

UPDATE training_sessions
SET main_set = replace(replace(replace(main_set, 'Practise', 'Practice'), 'practise', 'practice'), 'fuelling', 'fueling'),
    coach_notes = replace(replace(replace(coach_notes, 'Practise', 'Practice'), 'practise', 'practice'), 'fuelling', 'fueling')
WHERE product_id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01';

UPDATE training_sessions
SET coach_notes = 'The goal is to keep good form and technique—not race the clock.'
WHERE id = 'b7e4a1c2-0000-4000-8000-000000003001';

UPDATE training_weeks
SET objectives = replace(replace(replace(objectives, 'Practise', 'Practice'), 'practise', 'practice'), 'fuelling', 'fueling')
WHERE product_id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01';

UPDATE training_weeks
SET time_estimate = '2 hr 35 min (excluding optional strength/mobility)'
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000004';

UPDATE products
SET guidance = replace(replace(replace(guidance::text, 'Practise', 'Practice'), 'practise', 'practice'), 'fuelling', 'fueling')::jsonb
WHERE id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01';

INSERT INTO training_sessions (id, product_id, week_id, week_number, day_of_week, sport, title, duration_min, intensity, main_set, coach_notes, sort_order)
SELECT ('b7e4a1c2-0000-4000-8000-00000000' || w || '000')::uuid,
       'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01',
       ('b7e4a1c2-0000-4000-9000-00000000000' || w)::uuid,
       w, 0, 'rest', 'Rest day', NULL, 'Full rest',
       'Take a full rest day from structured training. Optional gentle walk or 10–15 minutes of comfortable mobility only if it helps you feel better. Do not turn the rest day into another workout.',
       'Use the day to recover and prepare: prioritise sleep, eat regular balanced meals, hydrate normally, check your bike and equipment, review the week ahead, and reflect on any soreness or fatigue. If you feel unusually tired or unwell, keep the day restful.',
       0
FROM generate_series(1, 4) AS w
WHERE EXISTS (SELECT 1 FROM training_weeks tw WHERE tw.id = ('b7e4a1c2-0000-4000-9000-00000000000' || w)::uuid)
ON CONFLICT (id) DO NOTHING;
