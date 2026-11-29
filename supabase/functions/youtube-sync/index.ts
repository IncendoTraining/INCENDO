// Pulls the latest uploads from the INCENDO YouTube channel and upserts them into
// educational_content as published 'video' rows, so new uploads appear on the Learn
// page automatically. Designed to be called two ways:
//   - On a schedule (Supabase cron / pg_cron), authenticated with CRON_SECRET.
//   - Manually by an admin from the app, authenticated with their own session.
// Safe to re-run at any time: videos are matched on youtube_video_id (unique), so an
// existing hand-edited title/category/published state is never overwritten — only
// rows the sync itself created (source = 'youtube_sync') are ever updated by it.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey, X-Cron-Secret',
};

const YOUTUBE_API = 'https://www.googleapis.com/youtube/v3';
const DEFAULT_CATEGORY = 'Triathlon';
const MAX_VIDEOS_PER_RUN = 25;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const apiKey = Deno.env.get('YOUTUBE_API_KEY');
    const channelId = Deno.env.get('YOUTUBE_CHANNEL_ID');
    if (!apiKey || !channelId) return json({ error: 'YouTube sync is not configured yet.' }, 503);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } },
    );

    const authorised = await isAuthorised(req, supabase);
    if (!authorised) return json({ error: 'Unauthorised.' }, 401);

    // Step 1: resolve the channel's "uploads" playlist id (one quota-cheap call,
    // cached for the rest of this run).
    const channelRes = await fetch(
      `${YOUTUBE_API}/channels?part=contentDetails&id=${encodeURIComponent(channelId)}&key=${apiKey}`,
    );
    const channelData = await channelRes.json().catch(() => null);
    const uploadsPlaylistId = channelData?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!channelRes.ok || !uploadsPlaylistId) {
      console.error('youtube-sync: could not resolve uploads playlist', channelRes.status, channelData);
      return json({ error: 'Could not reach YouTube for this channel.' }, 502);
    }

    // Step 2: list the most recent uploads from that playlist.
    const playlistRes = await fetch(
      `${YOUTUBE_API}/playlistItems?part=snippet&playlistId=${encodeURIComponent(uploadsPlaylistId)}&maxResults=${MAX_VIDEOS_PER_RUN}&key=${apiKey}`,
    );
    const playlistData = await playlistRes.json().catch(() => null);
    if (!playlistRes.ok || !Array.isArray(playlistData?.items)) {
      console.error('youtube-sync: could not list uploads', playlistRes.status, playlistData);
      return json({ error: 'Could not list videos for this channel.' }, 502);
    }

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const item of playlistData.items) {
      const snippet = item?.snippet;
      const videoId: string | undefined = snippet?.resourceId?.videoId;
      const title: string | undefined = snippet?.title;
      if (!videoId || !title || title === 'Private video' || title === 'Deleted video') { skipped++; continue; }

      const description: string = typeof snippet.description === 'string' ? snippet.description.trim().slice(0, 500) : '';
      const thumbnail: string | undefined =
        snippet.thumbnails?.maxres?.url ?? snippet.thumbnails?.high?.url ?? snippet.thumbnails?.default?.url;
      const publishedAt: string | undefined = snippet.publishedAt;

      const { data: existing } = await supabase
        .from('educational_content')
        .select('id, source')
        .eq('youtube_video_id', videoId)
        .maybeSingle();

      if (existing && existing.source !== 'youtube_sync') {
        // A hand-edited row already claims this video id — never touch it.
        skipped++;
        continue;
      }

      const row = {
        content_type: 'video' as const,
        category: DEFAULT_CATEGORY,
        title,
        description: description || null,
        youtube_url: `https://www.youtube.com/watch?v=${videoId}`,
        youtube_video_id: videoId,
        thumbnail_url: thumbnail ?? null,
        published: true,
        source: 'youtube_sync' as const,
        ...(publishedAt ? { created_at: publishedAt } : {}),
      };

      if (existing) {
        const { error } = await supabase.from('educational_content').update(row).eq('id', existing.id);
        if (error) throw error;
        updated++;
      } else {
        const { error } = await supabase.from('educational_content').insert(row);
        if (error) throw error;
        created++;
      }
    }

    return json({ ok: true, created, updated, skipped, total: playlistData.items.length });
  } catch (err) {
    console.error('youtube-sync failed:', err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});

async function isAuthorised(req: Request, supabase: ReturnType<typeof createClient>): Promise<boolean> {
  const cronSecret = Deno.env.get('CRON_SECRET');
  const providedSecret = req.headers.get('X-Cron-Secret');
  if (cronSecret && providedSecret && providedSecret === cronSecret) return true;

  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '').trim();
  if (!token) return false;
  const { data: { user } } = await supabase.auth.getUser(token);
  if (!user) return false;
  const claimRole = (user.app_metadata as Record<string, unknown> | null)?.role;
  const { data: profile } = await supabase.from('profiles').select('role, account_status').eq('id', user.id).maybeSingle();
  const isAdmin = claimRole === 'admin' || profile?.role === 'admin';
  const suspended = profile?.account_status && profile.account_status !== 'active';
  return !!isAdmin && !suspended;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
