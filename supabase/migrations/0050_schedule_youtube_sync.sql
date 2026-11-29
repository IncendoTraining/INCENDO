/*
# Run the YouTube sync automatically every 6 hours

1. Plain-English explanation
   Uses Postgres's pg_cron (scheduler) and pg_net (HTTP client) extensions —
   both provided by Supabase — to call the youtube-sync edge function on a
   recurring schedule, so new uploads on the INCENDO YouTube channel appear on
   the Learn page without anyone needing to trigger it by hand.

2. Security changes
   None to app-facing tables. Enables two Postgres extensions (pg_cron,
   pg_net) if not already present; both are standard, Supabase-maintained
   extensions with no effect on RLS or any existing grant.

3. Notes
   1. The schedule authenticates to the edge function with a shared secret,
      read from the Postgres setting `app.cron_secret` rather than written
      into this file, so the value itself is never committed to source
      control. Before this migration can actually fire successfully, run
      the one-off setup command described in the accompanying setup notes
      to set that value, and set the same value as the CRON_SECRET edge
      function secret.
   2. If `app.cron_secret` is not set when this runs, the scheduled job is
      still created, but every run will fail with an empty header value
      until the setting is configured — set it once, any time, and the
      next scheduled run will pick it up automatically (no need to re-run
      this migration).
   3. Every 6 hours is a reasonable default for a channel that doesn't
      upload multiple times a day; this can be changed later by re-running
      cron.unschedule('youtube-sync') and creating a new schedule.
*/

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'youtube-sync';

SELECT cron.schedule(
  'youtube-sync',
  '0 */6 * * *',
  $$
  SELECT net.http_post(
    url := 'https://fcnwtrkrqulkkrzzlczz.supabase.co/functions/v1/youtube-sync',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'X-Cron-Secret', current_setting('app.cron_secret', true)
    ),
    body := '{}'::jsonb
  );
  $$
);
