// Admin-only: reports whether Yoco is configured and returns the webhook URL to register in the Yoco dashboard.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabase = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', { auth: { persistSession: false } });

    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '').trim();
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return json({ error: 'Unauthorised.' }, 401);

    const claimRole = (user.app_metadata as Record<string, unknown> | null)?.role;
    const { data: profile } = await supabase.from('profiles').select('role, account_status').eq('id', user.id).maybeSingle();
    const isAdmin = claimRole === 'admin' || profile?.role === 'admin';
    const suspended = profile?.account_status && profile.account_status !== 'active';
    if (!isAdmin || suspended) return json({ error: 'Admin access required.' }, 403);

    const key = Deno.env.get('YOCO_SECRET_KEY');
    const webhookSecret = Deno.env.get('YOCO_WEBHOOK_SECRET');
    return json({
      keyConfigured: !!key,
      webhookConfigured: !!webhookSecret,
      testMode: !!key?.startsWith('sk_test_'),
      webhookUrl: `${supabaseUrl}/functions/v1/yoco-webhook`,
    });
  } catch (err) {
    console.error('yoco-admin failed:', err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
