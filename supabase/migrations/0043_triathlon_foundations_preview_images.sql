/*
# Triathlon Foundations 12-week plan: sample pages

1. Modified Tables
- `products`: sets `preview_images` on the TRIATHLON FOUNDATIONS 12-week starter pack
  to the cover page and the Week 01 page rendered from the plan PDF.

2. Security
- No changes to policies or grants.

3. Notes
1. Idempotent: re-running sets the same values.
*/

UPDATE products
SET preview_images = ARRAY[
  '/assets/previews/triathlon-foundations-cover.webp',
  '/assets/previews/triathlon-foundations-week01.webp'
]
WHERE id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12';
