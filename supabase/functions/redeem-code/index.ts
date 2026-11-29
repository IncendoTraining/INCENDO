// Edge function: redeem-code
// Actions:
//   - "validate": checks a code is valid + unused + not revoked + not expired. Returns product info. (no auth)
//   - "redeem": marks the code redeemed by a user and creates an entitlement. Uses the caller's auth token.
// Uses the service role key to read code hashes (admin-only table). Codes are hashed with SHA-256.
// verify_jwt is false so unauthenticated users can validate a code before signing up.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { createHash } from 'node:crypto';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface RedeemBody {
  action: 'validate' | 'redeem';
  code?: string;
  userId?: string;
  productId?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  try {
    const body = (await req.json()) as RedeemBody;
    const code = (body.code ?? '').trim().toUpperCase();
    if (!code) {
      return json({ error: 'Access code is required.' }, 400);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const codeHash = createHash('sha256').update(code).digest('hex');
    const { data: codeRow, error: codeErr } = await supabase
      .from('access_codes')
      .select('id, product_id, is_revoked, is_reusable, redeemed_by, redeemed_at, expires_at')
      .eq('code_hash', codeHash)
      .maybeSingle();

    if (codeErr) throw codeErr;
    if (!codeRow) {
      return json({ error: 'This code is not valid. Please check and try again.' }, 404);
    }
    if (codeRow.is_revoked) {
      return json({ error: 'This access code has been revoked. Contact support.' }, 403);
    }
    if (codeRow.expires_at && new Date(codeRow.expires_at) < new Date()) {
      return json({ error: 'This access code has expired. Contact support to request a new one.' }, 403);
    }
    if (codeRow.redeemed_by && !codeRow.is_reusable) {
      return json({ error: 'This access code has already been used.' }, 403);
    }

    const { data: product } = await supabase
      .from('products')
      .select('id, name, is_active')
      .eq('id', codeRow.product_id)
      .maybeSingle();

    if (!product || !product.is_active) {
      return json({ error: 'The training plan associated with this code is unavailable.' }, 404);
    }

    // When a specific plan was selected in the UI, the code must belong to that
    // exact product — a 30-week code cannot activate the 24-week plan.
    if (body.productId && product.id !== body.productId) {
      return json({ error: `This code is for a different plan (${product.name}). Please use the code that came with ${body.productId === product.id ? 'this' : 'the selected'} plan.` }, 403);
    }

    if (body.action === 'validate') {
      return json({ valid: true, productId: product.id, productName: product.name });
    }

    // action === 'redeem'
    // The entitlement is always granted to the user proven by the Authorization
    // bearer token. Any `userId` in the request body is ignored: this route is
    // public (verify_jwt = false) so the body cannot establish identity.
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace('Bearer ', '').trim();
    const { data: authData, error: authErr } = token
      ? await supabase.auth.getUser(token)
      : { data: { user: null }, error: new Error('missing token') };
    const userId = authData?.user?.id;
    if (authErr || !userId) {
      return json({ error: 'Sign-in is required to redeem a code.' }, 401);
    }

    // A reusable code cannot renew access that has already run out; a new single-use code (e.g. a gift) can.
    if (codeRow.is_reusable) {
      const { data: existing, error: existErr } = await supabase
        .from('entitlements')
        .select('expires_at')
        .eq('user_id', userId)
        .eq('product_id', product.id)
        .maybeSingle();
      if (existErr) throw existErr;
      if (existing?.expires_at && new Date(existing.expires_at) <= new Date()) {
        return json({ error: 'Your access to this plan has ended. Buy the plan again to start a new training period.' }, 403);
      }
    }

    // Claim the code atomically before granting anything. For a single-use code the
    // conditional update only succeeds for the first concurrent caller, so two
    // simultaneous requests cannot both redeem it.
    if (!codeRow.is_reusable) {
      const { data: claimed, error: claimErr } = await supabase
        .from('access_codes')
        .update({ redeemed_by: userId, redeemed_at: new Date().toISOString() })
        .eq('id', codeRow.id)
        .is('redeemed_by', null)
        .select('id');
      if (claimErr) throw claimErr;
      if (!claimed || claimed.length === 0) {
        return json({ error: 'This access code has already been used.' }, 403);
      }
    } else {
      const { error: markErr } = await supabase
        .from('access_codes')
        .update({ redeemed_by: userId, redeemed_at: new Date().toISOString() })
        .eq('id', codeRow.id);
      if (markErr) throw markErr;
    }

    // Create entitlement (upsert). If it already exists, that's fine.
    const { error: entErr } = await supabase
      .from('entitlements')
      .upsert(
        codeRow.is_reusable
          ? { user_id: userId, product_id: product.id, source: 'code', is_active: true }
          : { user_id: userId, product_id: product.id, source: 'code', is_active: true, expires_at: null },
        { onConflict: 'user_id,product_id' }
      );
    if (entErr) throw entErr;

    return json({ success: true, productId: product.id, productName: product.name });
  } catch (err) {
    console.error('redeem-code failed:', err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
