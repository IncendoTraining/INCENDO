/*
# Seed 20 more quick tips

1. Plain-English explanation
   The Learn page's "Quick tips" carousel (members) and "Tip of the day"
   (logged-out visitors) draw from educational_content where
   content_type = 'tip'. Migration 0052 seeded 50 tips across all 13
   categories in LEARN_CATEGORIES (src/lib/learn.ts); this adds 20 more,
   none duplicating an existing title, spread across those same
   categories.

2. Notes
   1. Same shape as 0052: content_type = 'tip', published = true
      immediately, no body/youtube_url/thumbnail_url (TipCard shows only
      category + title + description).
   2. Fresh gen_random_uuid() ids, so nothing to conflict with — safe to
      run once, same as 0052.
*/

INSERT INTO public.educational_content (content_type, category, title, description, published) VALUES
-- Swimming (2)
('tip', 'Swimming', 'Catch water with a high elbow', 'Dropping your elbow at the front of the stroke pushes water down instead of back. Keep your elbow higher than your hand as you catch, so you pull yourself forward, not downward.', true),
('tip', 'Swimming', 'Kick from the hip, not the knee', 'A big, bent-knee kick burns energy you need for the bike and run. Keep kicks small and quick, driven from the hip, mostly for balance rather than propulsion.', true),
-- Cycling (2)
('tip', 'Cycling', 'Shift before you need to', 'Waiting until a hill is already steep to change gear forces a hard, grinding shift under load. Anticipate the terrain and shift a little early to keep your cadence smooth.', true),
('tip', 'Cycling', 'Corner wide, apex late', 'Rushing into the inside of a corner limits your exit speed. Enter wide, touch the apex late, and you can start pedalling again sooner on the way out.', true),
-- Running (2)
('tip', 'Running', 'Check your form when you''re tired', 'Technique rarely breaks down in the first kilometre — it breaks down when fatigue sets in. Do a quick posture and stride check every 10–15 minutes late in a run.', true),
('tip', 'Running', 'Use downhills to recover, not to brake', 'Fighting a downhill with your brakes on tightens your quads and wastes the free speed. Let gravity do some of the work and lean slightly forward instead of leaning back.', true),
-- Strength & Conditioning (2)
('tip', 'Strength & Conditioning', 'Train your core for stability, not just looks', 'Sit-ups alone don''t build the core strength triathlon needs. Planks, dead bugs and anti-rotation work build the stability that keeps your form together late in a race.', true),
('tip', 'Strength & Conditioning', 'Don''t lift heavy the day before a key session', 'Strength work leaves your muscles fatigued for longer than it feels at the time. Schedule heavy lifting away from your most important swim, bike or run sessions.', true),
-- Training Principles (2)
('tip', 'Training Principles', 'Periodise your season', 'Training at the same intensity year-round leads to plateaus or burnout. Build in distinct base, build and race-specific phases, each with a different focus.', true),
('tip', 'Training Principles', 'Track trends, not single sessions', 'One bad session means little on its own. Look at how your pace, heart rate or how you feel trend over weeks before deciding whether something needs to change.', true),
-- Nutrition & Hydration (2)
('tip', 'Nutrition & Hydration', 'Fuel the session you''re about to do, not the one you did', 'Eating like yesterday''s long ride before today''s easy run leaves you sluggish. Match your fuelling to the session ahead, not out of habit.', true),
('tip', 'Nutrition & Hydration', 'Rehearse your post-race meal too', 'Many athletes plan race nutrition in detail but have nothing ready for afterward. Pack simple carbs and protein for the finish line — your appetite may surprise you.', true),
-- Race Preparation (2)
('tip', 'Race Preparation', 'Know the cut-off times', 'Arriving at a swim exit or bike check-in without knowing the cut-off adds unnecessary stress. Learn the key timings beforehand so you know exactly where you stand.', true),
('tip', 'Race Preparation', 'Arrive early enough to not rush', 'A rushed transition set-up raises your heart rate and your stress before you''ve even started. Give yourself more time than you think you need on race morning.', true),
-- Race Strategy (2)
('tip', 'Race Strategy', 'Pace by effort, not just numbers', 'Heat, wind or a tough course can make a "normal" pace feel very different on the day. Use your watts or pace as a guide, but let perceived effort have the final say.', true),
('tip', 'Race Strategy', 'Pick a landmark, not just a finish line', 'Focusing only on the distant finish can make the middle of a race feel endless. Choose a nearer landmark — a tree, a turn, a marker — and aim for that instead.', true),
-- Recovery (2)
('tip', 'Recovery', 'Active recovery beats doing nothing', 'A completely sedentary rest day can leave you feeling stiffer than an easy spin or walk. Gentle movement helps circulation without adding real training stress.', true),
('tip', 'Recovery', 'Don''t judge fitness by one rough morning', 'A single poor night''s sleep or a stressful day can skew your resting heart rate or how you feel. Give yourself grace before reading too much into one data point.', true),
-- Mental Performance (2)
('tip', 'Mental Performance', 'Write down why you started', 'When motivation dips mid-season, it helps to reconnect with your original goal. Keep a short note of why you took this on, and reread it on the hard days.', true),
('tip', 'Mental Performance', 'Separate the controllables from the worries', 'Before a race, list what you can actually influence — your warm-up, your pacing, your nutrition — and let the rest go. Most pre-race anxiety comes from dwelling on what you can''t control.', true);
