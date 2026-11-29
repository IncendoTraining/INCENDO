// Edge function: admin-generate-codes
// Generates cryptographically random access codes, stores their SHA-256 hash,
// and returns the plaintext once. Requires admin role.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { createHash, randomBytes } from 'node:crypto';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Verify caller is admin via JWT
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return json({ error: 'Unauthorised.' }, 401);

    // Authorisation is established server-side only. `app_metadata.role` is set by a
    // privileged backend and can never be written by the user; `profiles.role` is
    // likewise no longer updatable by the `authenticated` role (column grant revoked),
    // so both are trustworthy sources. Nothing from the request body is consulted.
    const claimRole = (user.app_metadata as Record<string, unknown> | null)?.role;
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, account_status')
      .eq('id', user.id)
      .maybeSingle();
    const isAdmin = claimRole === 'admin' || profile?.role === 'admin';
    const suspended = profile?.account_status && profile.account_status !== 'active';
    if (!isAdmin || suspended) return json({ error: 'Admin access required.' }, 403);

    const body = await req.json();
    const { action } = body as { action: 'generate' | 'revoke' | 'reactivate' };

    if (action === 'generate') {
      const { productId, count, label, expiresAt, isReusable } = body as {
        productId: string; count?: number; label?: string; expiresAt?: string; isReusable?: boolean;
      };
      const n = Math.min(Math.max(count ?? 1, 1), 100);
      if (!productId) return json({ error: 'Product ID is required.' }, 400);

      // verify product exists
      const { data: prod } = await supabase.from('products').select('id').eq('id', productId).maybeSingle();
      if (!prod) return json({ error: 'Product not found.' }, 404);

      const codes: { id: string; plaintext: string }[] = [];
      for (let i = 0; i < n; i++) {
        // 12 bytes → base32-ish, grouped XXXX-XXXX-XXXX-XXXX
        const raw = randomBytes(8).toString('hex').toUpperCase();
        const plaintext = `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
        const hash = createHash('sha256').update(plaintext).digest('hex');
        const { data, error } = await supabase.from('access_codes').insert({
          code_hash: hash,
          product_id: productId,
          label: label ?? null,
          expires_at: expiresAt ?? null,
          is_reusable: isReusable ?? false,
        }).select('id').maybeSingle();
        if (error || !data) throw error ?? new Error('Code insert returned no row.');
        codes.push({ id: data.id, plaintext });
      }
      return json({ codes });
    }

    if (action === 'revoke') {
      const { codeId } = body as { codeId: string };
      const { error } = await supabase.from('access_codes').update({ is_revoked: true }).eq('id', codeId);
      if (error) throw error;
      return json({ success: true });
    }

    if (action === 'reactivate') {
      const { codeId } = body as { codeId: string };
      const { error } = await supabase.from('access_codes').update({ is_revoked: false }).eq('id', codeId);
      if (error) throw error;
      return json({ success: true });
    }

    return json({ error: 'Unknown action.' }, 400);
  } catch (err) {
    console.error('admin-generate-codes failed:', err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
