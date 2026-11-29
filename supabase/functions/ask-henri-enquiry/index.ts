// Edge function: ask-henri-enquiry
// Receives an Ask Henri form submission, stores it via the caller's anon-key insert
// (already persisted by the frontend) and emails a notification to Henri through
// Resend using the RESEND_API_KEY secret.
//
// The frontend inserts the enquiry row first and then calls this function with the
// enquiry id; the function loads the row with the service role and emails it. If
// RESEND_API_KEY is not configured the function still returns success so the
// enquiry is not lost — the admin dashboard always shows every submission.
//
// This route is public (verify_jwt = false) because anonymous visitors may use the
// contact form, so the enquiry id alone must not be enough to send mail repeatedly.
// The notification is therefore CLAIMED atomically: the row is updated only while
// `notified_at` is still null and only while the enquiry is newer than the window
// below. One stored enquiry can produce at most one email, and an old or already
// notified id produces nothing. The response is identical whether or not the id
// exists, so the route cannot be used to probe for enquiries.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

// How recently an enquiry must have been created for its notification to be sent.
const NOTIFY_WINDOW_MS = 10 * 60 * 1000;

const NOTIFY_EMAIL = 'henri@henrischoeman.com';
const FROM_EMAIL = 'INCENDO Training <onboarding@resend.dev>';

interface NotifyBody {
  enquiryId?: string;
}

interface EnquiryRow {
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }
  try {
    const { enquiryId } = (await req.json()) as NotifyBody;
    if (!enquiryId) return json({ error: 'Enquiry id is required.' }, 400);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const apiKey = Deno.env.get('RESEND_API_KEY');
    if (!apiKey) {
      console.warn('RESEND_API_KEY not configured; enquiry stored without email.');
      return json({ success: true, emailed: false });
    }

    // Atomic claim: succeeds for the first caller only, and only for a freshly
    // created enquiry. A replayed or stale id matches no row and sends nothing.
    const freshSince = new Date(Date.now() - NOTIFY_WINDOW_MS).toISOString();
    const { data: claimed, error: claimErr } = await supabase
      .from('ask_henri_enquiries')
      .update({ notified_at: new Date().toISOString() })
      .eq('id', enquiryId)
      .is('notified_at', null)
      .gte('created_at', freshSince)
      .select('name, email, subject, category, message');
    if (claimErr) throw claimErr;
    if (!claimed || claimed.length === 0) {
      return json({ success: true, emailed: false });
    }

    const enquiry = claimed[0] as EnquiryRow;

    const bodyText = [
      `New Ask Henri enquiry from the INCENDO Training.`,
      ``,
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `Category: ${enquiry.category}`,
      `Subject: ${enquiry.subject}`,
      ``,
      `Message:`,
      enquiry.message,
    ].join('\n');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [NOTIFY_EMAIL],
        reply_to: enquiry.email,
        subject: `INCENDO Training enquiry: ${enquiry.subject}`,
        text: bodyText,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error('Resend send failed:', res.status, detail);
      return json({ success: true, emailed: false });
    }
    return json({ success: true, emailed: true });
  } catch (err) {
    console.error('ask-henri-enquiry failed:', err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
