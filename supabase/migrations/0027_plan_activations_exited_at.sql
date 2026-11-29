/*
# Let members exit a training plan

1. Modified Tables
- `plan_activations`
  - `exited_at` (timestamptz, nullable): when the member exited the plan. Null means the plan is
    still on their training. Exited rows are kept as history and are reset if the member starts
    the plan again.

2. Security
- No policy changes. Members can already update only their own activation rows
  (`activations_update_own`).

3. Notes
1. No data is removed by this migration.
*/

ALTER TABLE plan_activations ADD COLUMN IF NOT EXISTS exited_at timestamptz;
