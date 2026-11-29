/*
  # Fix duplicate weekly-time display on the starter plan's Week page

  1. Plain-English explanation
     Migration 0054 wrote the updated weekly time estimate into block_notes,
     but the Week page actually shows TWO fields: time_estimate (in the
     "Approx. weekly time" card) and block_notes (its own separate amber
     card) when both are present. Migration 0023 had already moved this
     plan's weekly time text out of block_notes into time_estimate
     specifically so only one would show — 0054 accidentally undid that by
     writing into block_notes again, so both cards ended up on screen with
     two different, out-of-sync time ranges.

  2. What this fixes
     - training_weeks.time_estimate: updated to the correct, current wording
       for all 4 weeks (the same text 0054 put in block_notes).
     - training_weeks.block_notes: cleared back to NULL for all 4 weeks,
       restoring the single-field display that 0023 established.

  3. Notes
     - Idempotent: re-running sets the same final values.
     - Only affects the Beginner Triathlon 4-Week Starter Plan (product id
       b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01).
*/

UPDATE public.training_weeks
SET time_estimate = '2 hr 55 min to 3 hr 30 min (excluding optional strength/walk)',
    block_notes = NULL
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000001';

UPDATE public.training_weeks
SET time_estimate = '3 hr 25 min to 4 hr 00 min (excluding optional strength/walk)',
    block_notes = NULL
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000002';

UPDATE public.training_weeks
SET time_estimate = '4 hr 05 min to 4 hr 40 min (excluding optional strength/walk)',
    block_notes = NULL
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000003';

UPDATE public.training_weeks
SET time_estimate = 'About 2 hr 45 min (excluding optional strength/mobility)',
    block_notes = NULL
WHERE id = 'b7e4a1c2-0000-4000-9000-000000000004';
