/*
  # Seed 4 YouTube videos into the educational content library

  1. Plain-English explanation
     Henri sent 4 specific videos from his YouTube channel to add to the Learn
     page right now, ahead of the automatic channel sync going live. These are
     added as content_type = 'video' rows with source = 'manual', so the later
     youtube_sync job will never touch or duplicate them (it only writes rows
     where source = 'youtube_sync', and skips upserting over anything else —
     see supabase/functions/youtube-sync/index.ts). If the channel sync later
     also picks up these same video ids, the ON CONFLICT clause on the unique
     youtube_video_id index quietly does nothing, so no duplicates are created.

  2. Notes
     - youtube_video_id is set so these rows naturally line up with however
       the sync job matches videos by id (migration 0049).
     - Categories match the existing LEARN_CATEGORIES list in src/lib/learn.ts.
     - published = true so they show up immediately on the Learn page.
*/

INSERT INTO public.educational_content (content_type, category, title, youtube_url, youtube_video_id, source, published) VALUES
('video', 'Race Preparation', 'Triathlon Race Week Preparation | 5 Tips', 'https://youtu.be/6SqswyLVNrE', '6SqswyLVNrE', 'manual', true),
('video', 'Nutrition & Hydration', 'Triathlon Race Nutrition | How to Fuel Your First Triathlon', 'https://youtu.be/MqJviJYRISU', 'MqJviJYRISU', 'manual', true),
('video', 'Race Strategy', '5 Triathlon Race-Day Mistakes to Avoid | Race Smarter', 'https://youtu.be/otq-ppWbI7A', 'otq-ppWbI7A', 'manual', true),
('video', 'Strength & Conditioning', '4 Best Gym Exercises for Triathletes | Build Strength for Swim, Bike & Run', 'https://youtu.be/CgfIHm8AA00', 'CgfIHm8AA00', 'manual', true)
ON CONFLICT (youtube_video_id) WHERE youtube_video_id IS NOT NULL DO NOTHING;
