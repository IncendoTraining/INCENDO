/*
  # Remove the "Weekly reflection" card from the starter plan

  1. Plain-English explanation
     Henri asked to take away the weekly reflection questions from the 4-Week
     Starter Plan. The Week page only shows the "Weekly reflection" card when
     a week's check_in_questions array is non-empty, so clearing it to an
     empty array for this plan's 4 weeks removes the card from the app with
     no code change, while leaving the check_in_questions feature itself
     intact for any other plan that uses it.

  2. Notes
     - Idempotent: setting the same empty array again is a no-op.
     - Only affects the 4 training_weeks rows belonging to the Beginner
       Triathlon 4-Week Starter Plan (product id
       b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01).
*/

UPDATE public.training_weeks
SET check_in_questions = '[]'::jsonb
WHERE product_id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01';
