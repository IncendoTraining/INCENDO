/*
# Seed quick tips across swim, bike, run, nutrition, recovery, race day and mental prep

1. Plain-English explanation
   The Learn page and Dashboard both now have a dedicated "tip" display (a
   category pill, bold headline, short body — see TipCard.tsx), but
   educational_content had zero rows of content_type = 'tip', so neither
   section had anything to show. Seeds ~35 practical, coach-voice tips
   covering every discipline plus race-day and mental performance, all
   published immediately so they appear live right away.

2. Notes
   1. Each tip is short enough to read in one glance, matching the existing
      TipCard design (no full article body needed — description is the
      whole tip).
   2. Categories used are all from the existing LEARN_CATEGORIES list in
      src/lib/learn.ts, so they integrate with the existing category
      filter on the Learn page without needing any code change.
   3. ON CONFLICT is not needed: these are brand-new rows with fresh
      gen_random_uuid() ids, so there is nothing to conflict with; safe to
      run once. Re-running this file would duplicate the tips, so it is
      written as a one-time seed, consistent with how other seed
      migrations in this project work.
*/

INSERT INTO public.educational_content (content_type, category, title, description, published) VALUES
-- Swimming
('tip', 'Swimming', 'Relax your hands', 'A tense, clawed hand creates drag. Keep your fingers loose with a slight gap — your forearm does the catching, not your fingers.', true),
('tip', 'Swimming', 'Exhale underwater', 'Holding your breath until you turn to breathe leaves you rushing and gasping. Exhale steadily underwater so all you need on the surface is a quick inhale.', true),
('tip', 'Swimming', 'Sight sparingly', 'Lift your eyes just enough to clear the water, glance, and drop back down. A high head sinks your hips and slows you down more than the extra sighting is worth.', true),
('tip', 'Swimming', 'Rotate from your core', 'Swimming flat on your stomach overworks your shoulders. Rotate your whole body from the hips so your lats and core drive each stroke.', true),
('tip', 'Swimming', 'Practice your race start', 'Open water starts are chaotic. Rehearse breathing to one side only and sighting every 6–8 strokes before race day so it is automatic under pressure.', true),
('tip', 'Swimming', 'Count your strokes', 'Tracking strokes per length is a simple way to spot fatigue creeping in. If your count climbs late in a session, your technique is breaking down, not just your fitness.', true),

-- Cycling
('tip', 'Cycling', 'Pedal in smooth circles', 'Stamping down hard and coasting on the upstroke wastes energy. Think about pulling your foot through the bottom of the stroke, not just pushing down.', true),
('tip', 'Cycling', 'Find your cadence sweet spot', 'Grinding a big gear slowly burns your legs for the run. Aim for 85–95 rpm on flats — it keeps the load on your cardiovascular system, not just your muscles.', true),
('tip', 'Cycling', 'Get aero before you need to', 'Don''t wait until you''re tired to get into your aero position. Practice holding it from the start of every ride so it becomes comfortable, not a last resort.', true),
('tip', 'Cycling', 'Fuel before you''re hungry', 'Waiting until you feel depleted on the bike means you''re already behind. Start eating in the first 20 minutes and keep a steady rhythm of small amounts.', true),
('tip', 'Cycling', 'Practice your nutrition one-handed', 'Reaching for a bottle or gel while holding a straight line is a skill. Practice it in training, not for the first time in a race with riders around you.', true),
('tip', 'Cycling', 'Save something for the run', 'Riding every hill at maximum effort feels great until you rack your bike. Hold back 5–10% of what you think you have, especially in the last third of the ride.', true),

-- Running
('tip', 'Running', 'Run tall off the bike', 'Your first kilometre off the bike will feel strange no matter what — that''s normal. Focus on standing up straight and taking short, quick steps rather than fighting it.', true),
('tip', 'Running', 'Increase cadence, not stride length', 'Overstriding to go faster increases impact and injury risk. Aim for quicker, shorter steps landing underneath your body instead of reaching out in front.', true),
('tip', 'Running', 'Relax your shoulders', 'Tension creeps into your shoulders and neck when you''re tired, and it bleeds into your whole stride. Do a shoulder shake every few minutes to release it.', true),
('tip', 'Running', 'Train your easy pace, truly easy', 'If every run feels hard, you never recover enough to get faster. Your easy runs should feel almost too slow — that''s where your aerobic base is actually built.', true),
('tip', 'Running', 'Practice negative splits', 'Starting too fast and fading is the most common race-day mistake. In training, practice running the second half of a session faster than the first.', true),
('tip', 'Running', 'Land midfoot, not on your heel', 'A hard heel strike acts like a brake with every step. Aim to land with your foot more underneath you, which naturally softens the impact.', true),

-- Strength & Conditioning
('tip', 'Strength & Conditioning', 'Don''t skip single-leg work', 'Triathlon is a one-leg-at-a-time sport. Single-leg squats, step-ups and lunges build the stability that bilateral exercises like squats simply can''t.', true),
('tip', 'Strength & Conditioning', 'Strengthen your hips, not just your legs', 'Weak hip stabilisers are behind a lot of knee and IT band pain in runners. Add clamshells and side-lying leg raises twice a week.', true),
('tip', 'Strength & Conditioning', 'Lift heavy, not just often', 'Light, high-rep sessions build endurance you already have from swim/bike/run. Twice a week, lift genuinely heavy for 4–6 reps to build the strength those sports don''t.', true),

-- Training Principles
('tip', 'Training Principles', 'Consistency beats intensity', 'One brilliant, brutal session a month does less for you than four moderate ones every week. Build a routine you can actually sustain for years, not days.', true),
('tip', 'Training Principles', 'Respect your rest days', 'Adaptation happens during recovery, not during the session itself. Skipping rest days to "get ahead" usually means getting behind through injury or burnout.', true),
('tip', 'Training Principles', 'Follow the 10% rule', 'Increasing your weekly training volume by more than about 10% at a time is one of the most common causes of overuse injury. Build up gradually.', true),
('tip', 'Training Principles', 'Train your weakness, race your strength', 'It''s tempting to spend extra time on the discipline you''re already good at. The biggest gains almost always come from the discipline you enjoy least.', true),

-- Nutrition & Hydration
('tip', 'Nutrition & Hydration', 'Practice your race-day nutrition in training', 'Race day is not the time to try a new gel or sports drink. Test everything — brand, timing, quantity — in training sessions that mimic race intensity.', true),
('tip', 'Nutrition & Hydration', 'Don''t fear carbs before a race', 'The night before a race isn''t the time for a low-carb "healthy" meal. Your muscles need accessible fuel — rice, pasta and bread are exactly right.', true),
('tip', 'Nutrition & Hydration', 'Drink to thirst, not by the clock', 'Forcing down water on a strict schedule regardless of conditions can be as harmful as drinking too little. Let thirst guide you, adjusting for heat and effort.', true),
('tip', 'Nutrition & Hydration', 'Replace sodium, not just water', 'Heavy sweating in hot races strips sodium as well as fluid. Plain water alone can leave you feeling worse — include electrolytes in your race-day plan.', true),

-- Race Preparation
('tip', 'Race Preparation', 'Lay out your kit the night before', 'Race morning has enough variables without searching for your other shoe. Lay everything out — wetsuit, numbers, nutrition — the night before, in the order you''ll use it.', true),
('tip', 'Race Preparation', 'Do a course recon if you can', 'Knowing where the hills, turns and aid stations are removes a huge amount of race-day anxiety. Drive or ride the course beforehand whenever possible.', true),
('tip', 'Race Preparation', 'Taper properly, trust the process', 'Cutting volume in race week can feel like you''re losing fitness. You aren''t — you''re letting your body absorb months of training so it shows up fresh.', true),

-- Race Strategy
('tip', 'Race Strategy', 'Start conservatively', 'Adrenaline makes the first few minutes of a race feel easy, which is exactly why so many athletes start too hard. Hold back deliberately until your body settles.', true),
('tip', 'Race Strategy', 'Break the race into small pieces', 'Thinking about the whole distance left can be overwhelming mid-race. Focus only on reaching the next aid station, the next buoy, or the next kilometre marker.', true),
('tip', 'Race Strategy', 'Have a plan B', 'Cramping, a mechanical issue, bad weather — something rarely goes exactly to plan. Decide beforehand how you''ll respond to a few likely setbacks so you''re not deciding under stress.', true),

-- Recovery
('tip', 'Recovery', 'Sleep is your best recovery tool', 'No supplement, device or technique comes close to what quality sleep does for recovery and adaptation. Protect it like you would a key training session.', true),
('tip', 'Recovery', 'Eat within the first hour after hard sessions', 'The window right after a long or intense session is when your body is most ready to absorb protein and carbohydrate for repair. Don''t skip it, even if you''re not hungry.', true),
('tip', 'Recovery', 'An easy week is still training', 'A deliberate down week isn''t time off — it''s when your body catches up on the adaptations from the weeks before. Resist the urge to "make up" for it.', true),

-- Injury Prevention
('tip', 'Injury Prevention', 'Don''t train through sharp pain', 'Dull muscle fatigue is normal; sharp, localised pain is not. Learn the difference, and back off early rather than pushing through until you''re forced to stop entirely.', true),
('tip', 'Injury Prevention', 'Replace your running shoes on schedule', 'Worn-out midsoles lose their shock absorption long before they look obviously worn. As a guide, replace running shoes every 600–800km.', true),

-- Mental Performance
('tip', 'Mental Performance', 'Control what you can control', 'Weather, other athletes, a flat tyre — you can''t control any of it. Spend your mental energy on your own effort, pacing and attitude instead.', true),
('tip', 'Mental Performance', 'Use a mantra for the hard moments', 'When a session or race gets tough, a short, simple phrase repeated in your head — "strong and smooth," "one step at a time" — can carry you through better than willpower alone.', true),
('tip', 'Mental Performance', 'Visualise the race beforehand', 'Mentally rehearsing the start, the tough middle section and the finish — including how you''ll respond if it gets hard — builds real confidence before you ever get there.', true),
('tip', 'Mental Performance', 'Reframe nerves as readiness', 'The same physical feeling — racing heart, fluttering stomach — can be labelled as anxiety or as excitement. Telling yourself "I''m ready" instead of "I''m nervous" changes how your body responds.', true),
('tip', 'Mental Performance', 'Focus on effort, not outcome', 'You can fully control how hard you work and how present you are. You can''t control your finishing time or place. Anchoring to effort keeps you steady when results are uncertain.', true),
('tip', 'Mental Performance', 'Expect the dark patch, don''t fear it', 'Almost every long race has a low point where everything feels harder than it should. Knowing it''s normal — and temporary — makes it far easier to push through when it arrives.', true),
('tip', 'Mental Performance', 'Celebrate small wins in training', 'Waiting for race day to feel proud of your progress leaves a lot of good work unacknowledged. Notice and appreciate the small improvements along the way.', true),

-- Beginner Advice
('tip', 'Beginner Advice', 'You don''t need the most expensive gear to start', 'A triathlon career has been built on a basic road bike and a pair of goggles many times over. Invest in coaching and consistency first; upgrade gear later as you progress.', true),
('tip', 'Beginner Advice', 'Learn to sight before race day', 'Swimming in a straight line without lane markings is a skill most pool swimmers have never practiced. Get open water (or sighting drills) in before your first race.', true),
('tip', 'Beginner Advice', 'Practice transitions', 'Fumbling with a wetsuit zip or socks that won''t go on can cost more time than an extra interval session saves. Rehearse your transitions exactly as you''ll do them on race day.', true);
