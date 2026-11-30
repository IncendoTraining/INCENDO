// Receives Yoco webhooks and fulfils the matching order.
//
// Yoco signs webhooks the same way Svix does: headers `webhook-id`, `webhook-timestamp`
// and `webhook-signature` are sent, and the expected signature is
//   base64( HMAC-SHA256( secret, "{webhook-id}.{webhook-timestamp}.{raw body}" ) )
// where `secret` is the base64 part after "whsec_" in the webhook signing secret shown
// in the Yoco dashboard. `webhook-signature` can list several "v1,<sig>" values
// space-separated; any one matching is accepted. Re-verifies the checkout with the
// Yoco API before unlocking anything, exactly like the Paystack webhook re-verifies
// with Paystack, so a forged or stale event can't unlock access on its own.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.57.4';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const YOCO_API = 'https://payments.yoco.com/api';

function verifySignature(secretB64: string, id: string, timestamp: string, raw: string, header: string): boolean {
  const secret = Buffer.from(secretB64.replace(/^whsec_/, ''), 'base64');
  const signedContent = `${id}.${timestamp}.${raw}`;
  const expected = createHmac('sha256', secret).update(signedContent).digest('base64');
  const candidates = header.split(' ').map((p) => p.split(',')[1]).filter(Boolean);
  const expectedBuf = Buffer.from(expected);
  return candidates.some((c) => {
    const candBuf = Buffer.from(c);
    return candBuf.length === expectedBuf.length && timingSafeEqual(candBuf, expectedBuf);
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const webhookSecret = Deno.env.get('YOCO_WEBHOOK_SECRET');
    const yocoKey = Deno.env.get('YOCO_SECRET_KEY');
    if (!webhookSecret || !yocoKey) return json({ error: 'Not configured.' }, 503);

    const raw = await req.text();
    const id = req.headers.get('webhook-id') ?? '';
    const timestamp = req.headers.get('webhook-timestamp') ?? '';
    const signature = req.headers.get('webhook-signature') ?? '';
    if (!id || !timestamp || !signature) return json({ error: 'Missing signature headers.' }, 401);

    // Reject stale deliveries/replays outside a 5 minute tolerance window.
    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) {
      return json({ error: 'Timestamp out of tolerance.' }, 401);
    }
    if (!verifySignature(webhookSecret, id, timestamp, raw, signature)) {
      return json({ error: 'Invalid signature.' }, 401);
    }

    const event = JSON.parse(raw) as { type?: string; payload?: { id?: string; metadata?: { order_id?: string } } };
    const checkoutId = event.payload?.id;
    if (event.type !== 'payment.succeeded' || !checkoutId) return json({ received: true });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } },
    );

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('id, user_id, product_id, amount_cents, status, questions, video_request_id')
      .eq('provider_checkout_id', checkoutId)
      .maybeSingle();
    if (orderErr) throw orderErr;
    // Yoco sends every account event here; ignore ones this app didn't create.
    if (!order || order.status === 'paid') return json({ received: true });

    // Re-verify directly with Yoco rather than trusting the webhook payload's amount.
    const res = await fetch(`${YOCO_API}/checkouts/${encodeURIComponent(checkoutId)}`, {
      headers: { Authorization: `Bearer ${yocoKey}` },
    });
    const checkout = await res.json().catch(() => null);
    if (!res.ok || checkout?.status !== 'completed') return json({ received: true });
    const payment = checkout.payment ?? {};
    if (payment.amount !== undefined && payment.amount !== order.amount_cents) {
      console.error('yoco-webhook: amount mismatch for order', order.id);
      return json({ received: true });
    }

    if (order.questions) {
      const { error: grantErr } = await supabase.rpc('grant_question_credits', { p_order_id: order.id, p_payment_id: String(payment.id ?? checkoutId) });
      if (grantErr) throw grantErr;
      return json({ received: true });
    }

    if (order.video_request_id) {
      const { data: first, error: markErr } = await supabase.rpc('mark_video_request_paid', { p_order_id: order.id, p_payment_id: String(payment.id ?? checkoutId) });
      if (markErr) throw markErr;
      if (first === true) await notifyVideoRequest(supabase, order.video_request_id);
      return json({ received: true });
    }

    const { error: updErr } = await supabase
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString(), provider_payment_id: String(payment.id ?? checkoutId) })
      .eq('id', order.id);
    if (updErr) throw updErr;
    const { error: entErr } = await supabase
      .from('entitlements')
      .upsert(
        { user_id: order.user_id, product_id: order.product_id, source: 'purchase', is_active: true, expires_at: null, revoked_at: null, revoked_reason: null },
        { onConflict: 'user_id,product_id' },
      );
    if (entErr) throw entErr;

    // Buying a paid plan also hands the buyer 5 Ask Henri credits, on top of
    // whatever balance they already have. A mail/credit hiccup here must not
    // undo the plan unlock above, so this is best-effort and logged, not thrown.
    const { error: creditErr } = await supabase.rpc('grant_plan_purchase_credits', { p_order_id: order.id });
    if (creditErr) console.error('grant_plan_purchase_credits failed for order', order.id, creditErr);

    return json({ received: true });
  } catch (err) {
    console.error('yoco-webhook failed:', err);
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
