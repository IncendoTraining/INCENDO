/*
  # Remove "print or save" wording from the PDF-extras callout

  1. Plain-English explanation
     Henri wants the starter plan's PDF guide to stay inside the app rather
     than being easy to print or save elsewhere, so the "There's more in your
     Training Guide" callout should not invite printing/saving. This updates
     just that one bullet in products.guidance.pdf_extras (seeded by migration
     0054) to describe the guide without mentioning print/save.

  2. Notes
     - Replaces the whole pdf_extras array (jsonb_set on one key) rather than
       touching individual array elements, since Postgres has no simple
       "replace the Nth array element" operator — the other 3 bullets are
       reproduced unchanged.
     - Idempotent: re-running sets the same array again.
     - This only changes wording shown in the app; it does not change the PDF
       viewer's own download/print controls, which Henri explicitly asked to
       leave as-is for now.
*/

UPDATE public.products
SET guidance = jsonb_set(
  guidance,
  '{pdf_extras}',
  '[
    "A full week-by-week overview with every session in one place.",
    "An illustrated guide to swim sighting, aero/race position on the bike and brick-run pacing.",
    "A race-week checklist to use when you move on to your full Olympic/70.3 build.",
    "A simple gear checklist for your first Olympic-distance or 70.3 race."
  ]'::jsonb
)
WHERE id = 'b7e4a1c2-4d5f-4a8b-9c1d-2e3f4a5b6c01';
