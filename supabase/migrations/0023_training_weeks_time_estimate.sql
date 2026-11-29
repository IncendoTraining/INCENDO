/*
# Add weekly time estimate to training weeks

1. Modified table `training_weeks`
- `time_estimate` (text): human-readable approximate weekly training time, e.g. "2 hr 50 min to 3 hr 20 min".
2. Data
- Starter plan weeks get their time estimate moved here; their `block_notes` are cleared so that
  field stays free for coaching notes.
3. Security
- No policy changes.
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='training_weeks' AND column_name='time_estimate') THEN
    ALTER TABLE training_weeks ADD COLUMN time_estimate text;
  END IF;
END $$;

UPDATE training_weeks SET time_estimate = block_notes, block_notes = NULL
WHERE product_id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01' AND time_estimate IS NULL AND block_notes IS NOT NULL;
