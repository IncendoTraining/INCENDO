/*
  # Validate the enquiry email address server-side

  The reply button in the admin enquiry list builds a `mailto:` link from the
  address stored on the enquiry. Any signed-in member chooses that value, so an
  address containing mailto separators (`?`, `&`), a comma, angle brackets or
  whitespace could inject extra headers (bcc, body) into the operator's reply.
  The client now percent-encodes the address; this constraint closes the same
  hole at the data layer, so a direct Data API call cannot store such a value.

  1. Changes
    - `ask_henri_enquiries.email` must be a single, plausibly-formed address:
      one `@`, no whitespace or newlines, and none of the characters that carry
      meaning in a mailto URL or an address list.

  2. Notes
    - All existing rows satisfy this (verified before applying), so the
      constraint is added validated and no data is rewritten.
    - Deliberately permissive about the local part beyond the forbidden
      characters: the goal is to block injection, not to police valid email.
*/

ALTER TABLE public.ask_henri_enquiries
  ADD CONSTRAINT ask_henri_enquiries_email_format_check
  CHECK (
    email ~ '^[^@[:space:],;:<>()\[\]\\"?&]{1,64}@[A-Za-z0-9]([A-Za-z0-9.-]{0,188}[A-Za-z0-9])?\.[A-Za-z]{2,}$'
  );
