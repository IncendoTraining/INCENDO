// Receives Paystack webhooks, checks the x-paystack-signature (HMAC-SHA512 of the raw body
// with the secret key), then re-verifies the transaction with Paystack before unlocking a plan
// or adding Ask Henri question credits, or confirming a video message request.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.57.4';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const key = Deno.env.get('PAYSTACK_SECRET_KEY');
    if (!key) return json({ error: 'Not configured.' }, 503);

    const raw = await req.text();
    const given = Buffer.from(req.headers.get('x-paystack-signature') ?? '');
    const expected = Buffer.from(createHmac('sha512', key).update(raw).digest('hex'));
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return json({ error: 'Invalid signature.' }, 401);

    const event = JSON.parse(raw) as { event?: string; data?: { reference?: string } };
    const reference = event.data?.reference;
    if (event.event !== 'charge.success' || !reference) return json({ received: true });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } },
    );

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('id, user_id, product_id, amount_cents, status, questions, video_request_id')
      .eq('provider_checkout_id', reference)
      .maybeSingle();
    if (orderErr) throw orderErr;
    // Paystack sends every account payment here; ignore ones this app didn't create.
    if (!order || order.status === 'paid') return json({ received: true });

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const tx = (await res.json().catch(() => null))?.data;
    if (!res.ok || tx?.status !== 'success') return json({ received: true });
    if (tx.amount !== order.amount_cents || String(tx.currency).toUpperCase() !== 'ZAR') {
      console.error('paystack-webhook: amount/currency mismatch for order', order.id);
      return json({ received: true });
    }

    if (order.questions) {
      const { error: grantErr } = await supabase.rpc('grant_question_credits', { p_order_id: order.id, p_payment_id: String(tx.id ?? '') });
      if (grantErr) throw grantErr;
      return json({ received: true });
    }

    if (order.video_request_id) {
      const { data: first, error: markErr } = await supabase.rpc('mark_video_request_paid', { p_order_id: order.id, p_payment_id: String(tx.id ?? '') });
      if (markErr) throw markErr;
      if (first === true) await notifyVideoRequest(supabase, order.video_request_id);
      return json({ received: true });
    }

    const { error: updErr } = await supabase
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString(), provider_payment_id: String(tx.id ?? '') })
      .eq('id', order.id);
    if (updErr) throw updErr;
    const { error: entErr } = await supabase
      .from('entitlements')
      .upsert(
        { user_id: order.user_id, product_id: order.product_id, source: 'purchase', is_active: true, expires_at: null, revoked_at: null, revoked_reason: null },
        { onConflict: 'user_id,product_id' },
      );
    if (entErr) throw entErr;

    return json({ received: true });
  } catch (err) {
    console.error('paystack-webhook failed:', err);
    return json({ error: 'Webhook processing failed.' }, 500);
  }
});

const OCCASIONS: Record<string, string> = {
  race_motivation: 'Motivation for a race', training: 'Training', advice: 'Advice',
  birthday: 'Birthday message', fan: 'Fan message', other: 'Something else',
};

async function notifyVideoRequest(supabase: SupabaseClient, requestId: string) {
  const apiKey = Deno.env.get('RESEND_API_KEY');
  if (!apiKey) return;
  try {
    const { data: r } = await supabase
      .from('video_requests')
      .select('occasion, recipient_name, name_pronunciation, from_name, event_name, event_date, details, delivery_email, due_by')
      .eq('id', requestId)
      .maybeSingle();
    if (!r) return;
    const text = [
      'New paid video message request (R1,500) from the INCENDO Training.',
      '',
      `Occasion: ${OCCASIONS[r.occasion] ?? r.occasion}`,
      `For: ${r.recipient_name}${r.name_pronunciation ? ` (pronounced: ${r.name_pronunciation})` : ''}`,
      r.from_name ? `From: ${r.from_name}` : '',
      r.event_name ? `Event: ${r.event_name}` : '',
      r.event_date ? `Event date: ${r.event_date}` : '',
      '',
      'What to say:',
      r.details,
      '',
      `Send the video (max 2 minutes) to: ${r.delivery_email}`,
      `Due by: ${r.due_by ? new Date(r.due_by).toDateString() : 'within 7 days'}`,
    ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from: 'INCENDO Training <onboarding@resend.dev>',
        to: ['henri@henrischoeman.com'],
        reply_to: r.delivery_email,
        subject: `New video message request for ${r.recipient_name}`,
        text,
      }),
    });
    if (!res.ok) console.error('Video request email failed:', res.status, await res.text());
  } catch (err) {
    console.error('Video request email failed:', err);
  }
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
