/*
  # Stop serving paid plan PDFs from the public web root

  The Durban 30-week product pointed at a path inside the app's static web root,
  so the paid PDF was downloadable by anyone with no account or entitlement. The
  files have been deleted from the repository and the viewer now only ever requests
  a signed URL from the private training-pdfs bucket.

  1. Changes
     - Clear pdf_storage_path / pdf_uploaded_at for any product whose PDF path
       points at the public web root, so the viewer reports "no PDF uploaded yet"
       instead of pointing at a file that no longer exists.

  2. Notes
     - No data is dropped: an admin re-uploads the PDF through the existing Admin
       uploader, which stores it privately under training-pdfs/<product_id>/.
*/

UPDATE public.products
SET pdf_storage_path = NULL,
    pdf_uploaded_at = NULL
WHERE pdf_storage_path LIKE 'public/%';
