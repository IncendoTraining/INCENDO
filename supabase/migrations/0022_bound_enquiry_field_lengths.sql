/*
  # Bound the length of submitted enquiry fields

  `enquiries_insert_own` only proves the row belongs to the caller, and every
  enquiry column is unconstrained `text`, so any signed-in member can post
  multi-megabyte submissions through the Data API and repeat it, bloating the
  table and making the admin enquiry screen unusable. The form now also sets
  maxLength, but that check lives in the browser and the browser is bypassable.

  1. Changes
    - Length ceilings on `ask_henri_enquiries`: name 120, subject 200,
      category 60, message 5000 characters, and non-blank name/subject/message.

  2. Notes
    - Limits are set well above the longest existing value (max 36 characters),
      so no current enquiry is affected and the form keeps working unchanged.
    - `email` length is already bounded by the format constraint added earlier.
*/

ALTER TABLE public.ask_henri_enquiries
  ADD CONSTRAINT ask_henri_enquiries_name_length_check
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  ADD CONSTRAINT ask_henri_enquiries_subject_length_check
    CHECK (char_length(btrim(subject)) BETWEEN 1 AND 200),
  ADD CONSTRAINT ask_henri_enquiries_category_length_check
    CHECK (char_length(btrim(category)) BETWEEN 1 AND 60),
  ADD CONSTRAINT ask_henri_enquiries_message_length_check
    CHECK (char_length(btrim(message)) BETWEEN 1 AND 5000);
