/*
# Highlight extra PDF content on the Beginner 70.3 plan

1. Modified data
- `products.guidance` for the Beginner 70.3 – 24-Week plan (seeded id c3f8b2d1-...7d02)
  gains a `pdf_extras` array: the topics covered in the full PDF guide that are not
  shown in the day-by-day sessions. The plan page shows these in a callout that links
  to the Training Guide tab.

2. Security
- No changes to tables, policies or grants.

3. Notes
- Idempotent: re-running simply overwrites the same key.
*/

UPDATE products
SET guidance = jsonb_set(
  coalesce(guidance, '{}'::jsonb),
  '{pdf_extras}',
  '["How to train each discipline: swim, bike and run", "Race day execution: pacing, transitions and fuelling on the day"]'::jsonb
)
WHERE id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d02';
