// Yoco (ZAR) checkout for paid plans, Ask Henri question packs, and video messages.
// - "create": starts a Yoco hosted checkout for a plan and returns the redirect URL.
// - "create_questions": same, for an Ask Henri question pack.
// - "create_video": same, for a personal video message request.
// - "verify": re-fetches the caller's checkout status from Yoco and fulfils the order once paid.
// Prices come from `products` or QUESTION_PACKS; nothing price-related is taken from the request.
// Actual fulfilment also happens via the yoco-webhook function — "verify" exists so the
// success-redirect page can resolve the order immediately without waiting on the webhook.
//
// "create_video" and its matching "verify" call are the one exception that does NOT require a
// signed-in session: a personal video message can be bought as a guest, with the finished video
// emailed to deliveryEmail, same as a member — they just don't get the "download it from your
// account" bonus (migration 0062), since that needs a user_id to check storage access against.
// Every other action (create, create_questions, and verify for a plan/question order) still
// requires Authorization, unchanged.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const ORIGIN_RE = /^(https:\/\/[a-z0-9.-]+|http:\/\/localhost)(:\d+)?$/i;
const YOCO_API = 'https://payments.yoco.com/api';

const QUESTION_PACKS = {
  single: { questions: 1, cents: 1500, label: '1 Ask Henri question' },
  bundle10: { questions: 10, cents: 10000, label: '10 Ask Henri questions' },
} as const;
type PackId = keyof typeof QUESTION_PACKS;

const VIDEO_PRICE_CENTS = 150000;
const VIDEO_OCCASIONS = {
  race_motivation: 'Motivation for a race',
  training: 'Training',
  advice: 'Advice',
  birthday: 'Birthday message',
  fan: 'Fan message',
  other: 'Something else',
} as const;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;

interface VideoInput {
  occasion?: string; recipientName?: string; namePronunciation?: string; fromName?: string;
  eventName?: string; eventDate?: string; details?: string; deliveryEmail?: string;
}

function cleanVideo(v: VideoInput | undefined): { error: string } | { row: Record<string, unknown> } {
  if (!v) return { error: 'Please fill in your video request.' };
  const s = (x: unknown, max: number) => (typeof x === 'string' ? x.trim().slice(0, max) : '');
  const occasion = s(v.occasion, 40);
  if (!Object.hasOwn(VIDEO_OCCASIONS, occasion)) return { error: 'Please choose what the video is for.' };
  const recipient = s(v.recipientName, 80);
  if (!recipient) return { error: 'Please tell Henri who the video is for.' };
  const details = typeof v.details === 'string' ? v.details.trim() : '';
  if (details.length < 20 || details.length > 1000) return { error: 'Please describe what Henri should say in 20 to 1000 characters.' };
  const email = s(v.deliveryEmail, 254);
  if (!EMAIL_RE.test(email)) return { error: 'Please enter a valid email address for delivery.' };
  const date = s(v.eventDate, 10);
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Please enter a valid date.' };
  return {
    row: {
      occasion,
      recipient_name: recipient,
      name_pronunciation: s(v.namePronunciation, 120) || null,
      from_name: s(v.fromName, 80) || null,
      event_name: s(v.eventName, 120) || null,
      event_date: date || null,
      details,
      delivery_email: email,
    },
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const yocoKey = Deno.env.get('YOCO_SECRET_KEY');
    if (!yocoKey) return json({ error: 'Online payments are not available yet. Please try again later.' }, 503);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } },
    );

    // Unlike every other action, a video message can be bought as a guest, so the token is
    // only resolved to a user here, never required yet — each branch below decides for itself
    // whether it needs `user` to be non-null.
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '').trim();
    const { data: { user } } = token ? await supabase.auth.getUser(token) : { data: { user: null } };

    const body = (await req.json()) as {
      action?: 'create' | 'create_questions' | 'create_video' | 'verify'; productId?: string; orderId?: string; pack?: string; video?: VideoInput;
    };

    if (body.action === 'verify') {
      if (!body.orderId) return json({ error: 'Order is required.' }, 400);
      let query = supabase
        .from('orders')
        .select('id, user_id, product_id, amount_cents, status, provider_checkout_id, questions, video_request_id')
        .eq('id', body.orderId);
      // A guest has no session at all, so they can only ever verify by the opaque order id
      // itself (from their own browser URL) — never by user_id, which is null for their order.
      // A signed-in caller still must own the order, same as before.
      query = user ? query.eq('user_id', user.id) : query.is('user_id', null);
      const { data: order, error } = await query.maybeSingle();
      if (error) throw error;
      if (!order || !order.provider_checkout_id) return json({ error: 'Order not found.' }, 404);
      return json({ status: await fulfil(supabase, yocoKey, order) });
    }

    if (body.action !== 'create' && body.action !== 'create_questions' && body.action !== 'create_video') return json({ error: 'Unknown action.' }, 400);
    if (user && !user.email) return json({ error: 'Your account needs an email address to pay.' }, 400);
    // A fully anonymous caller may only proceed for create_video (guest checkout); every
    // other action still requires a signed-in user with an email, checked above.
    if (!user && body.action !== 'create_video') return json({ error: 'Please sign in to continue.' }, 401);

    const origin = req.headers.get('Origin') ?? '';
    if (!ORIGIN_RE.test(origin)) return json({ error: 'Invalid request origin.' }, 400);

    if (body.action === 'create_video') {
      const cleaned = cleanVideo(body.video);
      if ('error' in cleaned) return json({ error: cleaned.error }, 400);
      const { data: request, error: reqErr } = await supabase
        .from('video_requests')
        .insert({ ...cleaned.row, user_id: user?.id ?? null })
        .select('id')
        .maybeSingle();
      if (reqErr || !request) throw reqErr ?? new Error('Video request insert returned no row.');
      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert({ user_id: user?.id ?? null, product_id: null, video_request_id: request.id, amount_cents: VIDEO_PRICE_CENTS, currency: 'ZAR', provider: 'yoco' })
        .select('id')
        .maybeSingle();
      if (orderErr || !order) throw orderErr ?? new Error('Order insert returned no row.');
      return await initialize(supabase, yocoKey, {
        orderId: order.id, cents: VIDEO_PRICE_CENTS, back: `${origin}/video-message`, label: 'Personal video message from Henri',
      });
    }

    if (body.action === 'create_questions') {
      if (!user) return json({ error: 'Please sign in to continue.' }, 401);
      if (!body.pack || !Object.hasOwn(QUESTION_PACKS, body.pack)) return json({ error: 'Please choose a question pack.' }, 400);
      const packId = body.pack as PackId;
      const pack = QUESTION_PACKS[packId];
      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert({ user_id: user.id, product_id: null, question_pack: packId, questions: pack.questions, amount_cents: pack.cents, currency: 'ZAR', provider: 'yoco' })
        .select('id')
        .maybeSingle();
      if (orderErr || !order) throw orderErr ?? new Error('Order insert returned no row.');
      return await initialize(supabase, yocoKey, {
        orderId: order.id, cents: pack.cents, back: `${origin}/ask-henri`, label: pack.label,
      });
    }

    if (!user) return json({ error: 'Please sign in to continue.' }, 401);
    if (!body.productId) return json({ error: 'Plan is required.' }, 400);

    const { data: product, error: prodErr } = await supabase
      .from('products')
      .select('id, name, is_active, archived_at, access_type, price_cents')
      .eq('id', body.productId)
      .maybeSingle();
    if (prodErr) throw prodErr;
    if (!product || !product.is_active || product.archived_at) return json({ error: 'This plan is not available.' }, 404);
    if (product.access_type === 'free' || !(product.price_cents > 0)) return json({ error: 'This plan is free and does not need payment.' }, 400);

    const { data: owned } = await supabase
      .from('entitlements')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', product.id)
      .eq('is_active', true)
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .maybeSingle();
    if (owned) return json({ alreadyOwned: true });

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({ user_id: user.id, product_id: product.id, amount_cents: product.price_cents, currency: 'ZAR', provider: 'yoco' })
      .select('id')
      .maybeSingle();
    if (orderErr || !order) throw orderErr ?? new Error('Order insert returned no row.');

    return await initialize(supabase, yocoKey, {
      orderId: order.id, cents: product.price_cents, back: `${origin}/plans/${product.id}`, label: product.name,
    });
  } catch (err) {
    console.error('yoco-checkout failed:', err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});

async function initialize(
  supabase: SupabaseClient,
  key: string,
  o: { orderId: string; cents: number; back: string; label: string },
) {
  // Yoco's hosted Checkout API: a checkout is created server-side with an amount in
  // the smallest currency unit (cents) and returns a redirectUrl to send the customer
  // to. metadata is echoed back verbatim on the webhook payload.
  const res = await fetch(`${YOCO_API}/checkouts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      amount: o.cents,
      currency: 'ZAR',
      successUrl: `${o.back}?payment=success&order=${o.orderId}`,
      cancelUrl: `${o.back}?payment=cancelled`,
      failureUrl: `${o.back}?payment=failed`,
      metadata: { order_id: o.orderId, item: o.label },
    }),
  });
  const init = await res.json().catch(() => null);
  if (!res.ok || typeof init?.redirectUrl !== 'string' || !init?.id) {
    console.error('Yoco checkout create failed:', res.status, init);
    await supabase.from('orders').update({ status: 'failed' }).eq('id', o.orderId);
    return json({ error: 'We could not start the payment. Please try again.' }, 502);
  }
  const { error: updErr } = await supabase.from('orders').update({ provider_checkout_id: init.id }).eq('id', o.orderId);
  if (updErr) throw updErr;
  return json({ redirectUrl: init.redirectUrl, orderId: o.orderId });
}

interface OrderRow {
  id: string; user_id: string | null; product_id: string | null; amount_cents: number; status: string;
  provider_checkout_id: string; questions: number | null; video_request_id: string | null;
}

async function fulfil(supabase: SupabaseClient, key: string, order: OrderRow): Promise<'paid' | 'pending' | 'failed' | 'cancelled'> {
  if (order.status === 'paid') return 'paid';
  const res = await fetch(`${YOCO_API}/checkouts/${encodeURIComponent(order.provider_checkout_id)}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  const checkout = await res.json().catch(() => null);
  if (!res.ok || !checkout) return 'pending';

  // Yoco checkout statuses: created, processing, completed, failed, expired, cancelled.
  if (checkout.status === 'completed') {
    const payment = checkout.payment ?? {};
    if (payment.amount !== undefined && payment.amount !== order.amount_cents) {
      console.error('yoco: amount mismatch for order', order.id);
      return 'failed';
    }
    if (order.questions) {
      const { error: grantErr } = await supabase.rpc('grant_question_credits', { p_order_id: order.id, p_payment_id: String(payment.id ?? checkout.id ?? '') });
      if (grantErr) throw grantErr;
      return 'paid';
    }
    if (order.video_request_id) {
      const { data: first, error: markErr } = await supabase.rpc('mark_video_request_paid', { p_order_id: order.id, p_payment_id: String(payment.id ?? checkout.id ?? '') });
      if (markErr) throw markErr;
      if (first === true) await notifyVideoRequest(supabase, order.video_request_id);
      return 'paid';
    }
    const { error: updErr } = await supabase
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString(), provider_payment_id: String(payment.id ?? checkout.id ?? '') })
      .eq('id', order.id);
    if (updErr) throw updErr;
    const { error: entErr } = await supabase
      .from('entitlements')
      .upsert(
        { user_id: order.user_id, product_id: order.product_id, source: 'purchase', is_active: true, expires_at: null, revoked_at: null, revoked_reason: null },
        { onConflict: 'user_id,product_id' },
      );
    if (entErr) throw entErr;

    // Buying a paid plan also hands the buyer 5 Ask Henri credits, on top of whatever
    // balance they already have. Mirrors yoco-webhook's same call — grant_plan_purchase_credits
    // is idempotent (guarded by orders.ask_henri_credits_granted), so it's safe for both the
    // webhook and this client-polled verify path to call it for the same order. A mail/credit
    // hiccup here must not undo the plan unlock above, so this is best-effort and logged, not thrown.
    const { error: creditErr } = await supabase.rpc('grant_plan_purchase_credits', { p_order_id: order.id });
    if (creditErr) console.error('grant_plan_purchase_credits failed for order', order.id, creditErr);

    return 'paid';
  }
  if (checkout.status === 'failed' || checkout.status === 'expired' || checkout.status === 'cancelled') {
    const next = checkout.status === 'failed' ? 'failed' : 'cancelled';
    await supabase.from('orders').update({ status: next }).eq('id', order.id).eq('status', 'pending');
    return next;
  }
  return 'pending';
}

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
      `Occasion: ${VIDEO_OCCASIONS[r.occasion as keyof typeof VIDEO_OCCASIONS] ?? r.occasion}`,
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
