/*
# Reusable access code for the 30-Week Durban Beginner Plan

1. Purpose
- Inserts a single reusable access code for the IRONMAN 70.3 Durban 30-Week Beginner Training Plan.
- The code is reusable (is_reusable = true) so multiple athletes can redeem it.
2. Security
- Only the SHA-256 hash is stored, matching the existing access_codes schema used by the admin-generate-codes edge function.
- No RLS changes; existing entitlement-gated policies remain in force.
*/

INSERT INTO public.access_codes (code_hash, product_id, label, is_reusable, is_revoked)
SELECT encode(digest('DURBAN-30WK-BEGI-NNER', 'sha256'), 'hex'),
       p.id,
       'Reusable — Durban 30-Week Beginner Plan',
       true,
       false
FROM public.products p
WHERE p.name = 'IRONMAN 70.3 Durban — 30-Week Beginner Training Plan'
AND NOT EXISTS (
  SELECT 1 FROM public.access_codes ac
  WHERE ac.product_id = p.id
    AND ac.code_hash = encode(digest('DURBAN-30WK-BEGI-NNER', 'sha256'), 'hex')
);
