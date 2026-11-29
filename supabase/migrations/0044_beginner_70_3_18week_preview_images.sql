/*
# Beginner 70.3 18-week plan: sample pages

1. Modified Tables
- `products`: sets `preview_images` on the BEGINNER 70.3 18-week plan to its cover page
  and Week 01 page (watermarked "PLAN PREVIEW", matching the 24-week plan samples).

2. Security
- No changes to policies or grants.

3. Notes
1. Idempotent: re-running sets the same values.
*/

UPDATE products
SET preview_images = ARRAY[
  '/assets/previews/beginner-70-3-18-week-cover.webp',
  '/assets/previews/beginner-70-3-18-week-week01.webp'
]
WHERE id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18';
