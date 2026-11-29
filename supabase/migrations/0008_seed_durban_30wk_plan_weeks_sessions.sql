/*
# Seed the fixed Incendo IRONMAN 70.3 Durban 30-week beginner plan

1. Product
- Adds the fixed 30-week plan, its dates, race context, and supplied PDF path.
2. Training data
- Adds 30 dated weeks with the PDF-authored block, target hours, objective, recovery/taper notes, and five check-in questions.
- Adds the exact Monday-to-Sunday session sequence, titles, durations, and PDF coaching cues.
3. Integrity
- Existing products, weeks, and sessions are preserved. Matching missing rows are inserted only.
- Printed PDF target hours are retained where the request summary differs; the UI surfaces this as a source note.
4. Security
- Existing entitlement-gated RLS policies remain in force. No public training-session access is added.
*/

ALTER TABLE public.training_weeks ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE public.training_weeks ADD COLUMN IF NOT EXISTS end_date date;
ALTER TABLE public.training_weeks ADD COLUMN IF NOT EXISTS target_hours numeric(4,1);
ALTER TABLE public.training_weeks ADD COLUMN IF NOT EXISTS block_notes text;
ALTER TABLE public.training_weeks ADD COLUMN IF NOT EXISTS check_in_questions jsonb NOT NULL DEFAULT '[]'::jsonb;

DO $$
DECLARE
  pid uuid;
  wid uuid;
  i int;
  d int;
  v_hours numeric[] := ARRAY[4.5,4.8,5.2,5.5,5.9,6.2,6.6,4.2,6.0,6.5,6.9,7.3,7.8,8.2,8.7,9.2,5.5,7.1,7.6,8.2,8.8,9.3,9.8,10.4,10.5,10.9,11.4,8.5,6.5,4.0];
  v_mon text[] := ARRAY['Mobility 10–15 min or rest','Mobility 10–15 min or rest','Strength / mobility 30 min','Strength / mobility 30 min','Strength / mobility 35 min','Strength / mobility 35 min','Strength / mobility 35 min','Strength / mobility 25 min','Strength / mobility 30 min','Strength / mobility 30 min','Strength / mobility 35 min','Strength / mobility 35 min','Strength / mobility 40 min','Strength / mobility 40 min','Strength / mobility 45 min','Strength / mobility 45 min','Strength / mobility 30 min','Strength / mobility 35 min','Strength / mobility 35 min','Strength / mobility 40 min','Strength / mobility 40 min','Strength / mobility 45 min','Strength / mobility 45 min','Strength / mobility 50 min','Strength / mobility 45 min','Strength / mobility 50 min','Strength / mobility 50 min','Strength / mobility 40 min','Strength / mobility 35 min','Rest'];
  v_mon_min int[] := ARRAY[NULL,NULL,30,30,35,35,35,25,30,30,35,35,40,40,45,45,30,35,35,40,40,45,45,50,45,50,50,40,35,NULL];
  v_swim int[] := ARRAY[35,35,40,45,45,45,50,35,45,50,50,55,55,60,65,65,40,50,55,60,65,65,70,75,75,80,80,60,50,25];
  v_bike int[] := ARRAY[25,25,30,30,35,35,35,25,35,40,40,45,45,45,50,55,30,40,45,50,50,50,55,55,60,60,65,50,35,30];
  v_run int[] := ARRAY[25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,20];
  v_sat int[] := ARRAY[60,65,65,65,85,85,95,55,90,100,105,110,120,125,130,140,80,110,120,130,140,150,160,170,175,180,190,140,100,NULL];
  v_brick int[] := ARRAY[0,0,0,0,10,10,10,10,10,15,15,15,15,15,15,15,15,20,20,20,20,20,20,20,20,20,20,20,20,0];
  v_sun int[] := ARRAY[90,95,95,95,115,120,130,85,120,130,140,145,160,165,175,185,115,140,150,160,175,185,195,205,210,215,225,165,130,NULL];
  v_optional_swim int[] := ARRAY[0,0,0,0,45,45,50,30,40,45,45,50,50,55,55,60,35,45,50,55,60,60,65,70,70,70,75,55,40,0];
  v_block text[] := ARRAY['Foundation 1: routine & skills','Foundation 1: routine & skills','Foundation 1: routine & skills','Foundation 1: routine & skills','Foundation 2: gentle progression','Foundation 2: gentle progression','Foundation 2: gentle progression','Recovery week 1','Aerobic development 1','Aerobic development 1','Aerobic development 1','Aerobic development 1','Aerobic development 2','Aerobic development 2','Aerobic development 2','Aerobic development 2','Recovery week 2','Endurance build','Endurance build','Endurance build','Endurance build','Race-specific preparation','Race-specific preparation','Race-specific preparation','Peak / rehearsal','Peak / rehearsal','Peak / rehearsal','Taper 1','Taper 2','Race week'];
  v_objective text[] := ARRAY['Start gently. Establish routine and learn how easy effort should feel.','Repeat the routine; practise relaxed breathing in the pool and safe bike handling.','Build consistency, not speed. Use run/walk breaks before you need them.','Review recovery and soreness. Keep every session conversational.','Extend one easy session slightly; avoid increasing every session at once.','Practise a small snack and regular drinking on the longer bike.','Consolidate the first block; finish sessions feeling in control.','Recovery: reduce volume, keep movement relaxed, and prioritise sleep.','Return to normal training without trying to make up missed volume.','Build aerobic time gradually; keep technique ahead of pace.','Practise steady bike cadence and a relaxed run/walk rhythm.','Review fuelling tolerance and equipment comfort.','Develop repeatable swim rhythm and confidence with longer easy intervals.','Long bike becomes a weekly anchor; practise eating while riding safely.','Keep easy sessions easy; add no extra work if tired.','Check progress: consistency, energy, sleep and any recurring pain.','Recovery: reduce volume and remove all hard efforts.','Build again from a fresh baseline; do not jump straight to peak effort.','Extend the long bike only if the previous week was well tolerated.','Introduce a short brick run after the bike, fully easy.','Practise transition logistics and the first 10 minutes of running off the bike.','Use race kit and nutrition in training; no new products on race day.','Practise pacing discipline: the bike should leave you able to run.','Rehearse a controlled race-morning routine and equipment checklist.','Peak preparation begins; prioritise the long bike and safe, steady run/walk.','Race rehearsal at controlled effort; practise the full fuelling routine.','Last key endurance week. Do not turn the rehearsal into an all-out race.','Taper: reduce volume, retain familiar rhythm, protect sleep.','Taper further; short sessions only, no fitness tests or new equipment.','Race week: stay calm, prepare logistics, and race within your ability.'];
  v_check jsonb := '["Did I keep easy sessions easy?","Did I fuel and hydrate during longer sessions?","Did I sleep and recover reasonably well?","Is any pain worsening or changing how I move?","What one adjustment would make next week more consistent?"]'::jsonb;
  v_title text;
  v_session text;
  v_sport text;
  v_cue text;
  v_duration int;
BEGIN
  SELECT id INTO pid FROM public.products WHERE name = 'IRONMAN 70.3 Durban — 30-Week Beginner Training Plan' LIMIT 1;
  IF pid IS NULL THEN
    INSERT INTO public.products (name, description, duration_weeks, intro, pdf_storage_path, is_active)
    VALUES ('IRONMAN 70.3 Durban — 30-Week Beginner Training Plan', 'A fixed 30-week beginner journey for the 1.9 km swim, 90 km bike and 21.1 km run. Built around consistency, gradual progression, easy aerobic training, technique, fuelling and recovery.', 30, 'Training starts Sunday 8 November 2026 and builds toward Sunday 6 June 2027. The supplied PDF is the source of truth; official organiser information takes precedence for current event details.', 'public/training-plans/incendo-triathlon/ironman-70.3-durban-beginner/Incendo_30_Week_70.3_Durban_Beginner_Plan copy.pdf', true)
    RETURNING id INTO pid;
  ELSE
    UPDATE public.products SET duration_weeks = 30, pdf_storage_path = 'public/training-plans/incendo-triathlon/ironman-70.3-durban-beginner/Incendo_30_Week_70.3_Durban_Beginner_Plan copy.pdf', is_active = true WHERE id = pid;
  END IF;

  FOR i IN 1..30 LOOP
    INSERT INTO public.training_weeks (product_id, week_number, title, objectives, start_date, end_date, target_hours, block_notes, check_in_questions)
    SELECT pid, i, format('Week %s • %s', lpad(i::text, 2, '0'), v_block[i]), v_objective[i], DATE '2026-11-08' + ((i - 1) * 7), DATE '2026-11-14' + ((i - 1) * 7), v_hours[i], CASE WHEN i IN (8,17) THEN 'Reduce total training, keep effort easy and remove hard efforts. You should finish the week feeling fresher. If fatigue or pain is not improving, take more rest.' WHEN i IN (28,29) THEN 'Reduce volume and stress. Keep familiar movement, prioritise sleep and do not test fitness or introduce new equipment.' WHEN i = 30 THEN 'No hard training. Follow the official athlete guide, organise equipment early, eat familiar foods and race within your ability.' ELSE NULL END, v_check
    WHERE NOT EXISTS (SELECT 1 FROM public.training_weeks WHERE product_id = pid AND week_number = i);
    SELECT id INTO wid FROM public.training_weeks WHERE product_id = pid AND week_number = i;

    FOR d IN 0..6 LOOP
      v_session := NULL; v_sport := NULL; v_cue := NULL; v_duration := NULL;
      IF d = 0 THEN v_session := v_mon[i]; v_sport := CASE WHEN i = 30 THEN 'rest' ELSE 'strength' END; v_duration := v_mon_min[i]; v_cue := CASE WHEN i = 30 THEN 'Full rest; gentle mobility only if it helps.' ELSE 'Strength should be controlled, not exhausting. Focus on movement quality.' END;
      ELSIF d = 1 THEN v_session := CASE WHEN i = 30 THEN 'Swim 25 min' ELSE format('Swim technique %s min', v_swim[i]) END; v_sport := 'swim'; v_duration := v_swim[i]; v_cue := CASE WHEN i = 30 THEN 'Easy technique: relaxed exhalation, body position and short repeats.' ELSE 'Keep rests generous; finish each repeat with good technique.' END;
      ELSIF d = 2 THEN v_session := CASE WHEN i = 30 THEN 'Bike 30 min' ELSE format('Bike aerobic %s min', v_bike[i]) END; v_sport := 'bike'; v_duration := v_bike[i]; v_cue := CASE WHEN i = 30 THEN 'Very easy spin; check bike fit and practise smooth braking if safe.' ELSE 'RPE 2–4. Practise safe handling and a steady, comfortable cadence.' END;
      ELSIF d = 3 THEN v_session := CASE WHEN i = 30 THEN 'Run/walk 20 min' ELSE format('Easy run/walk %s min', v_run[i]) END; v_sport := 'run'; v_duration := v_run[i]; v_cue := CASE WHEN i = 30 THEN 'Comfortable intervals; stop while form is still relaxed.' ELSE 'Conversational effort; use a planned run/walk ratio if helpful.' END;
      ELSIF d = 4 THEN v_session := 'Rest'; v_sport := 'rest'; v_cue := CASE WHEN i = 30 THEN 'Prepare kit and prioritise sleep.' ELSE 'Full rest day. A short walk or gentle mobility is optional.' END;
      ELSIF d = 5 THEN
        IF i = 30 THEN v_session := 'Short swim 15 min + easy spin 15 min'; v_duration := 30; v_cue := 'Optional activation only; no fatigue.';
        ELSE v_session := format('Long bike %s min%s', v_sat[i], CASE WHEN v_brick[i] > 0 THEN format(' + brick run/walk %s min', v_brick[i]) ELSE '' END); v_duration := v_sat[i] + v_brick[i]; v_cue := 'Eat and drink during longer rides. Brick running must feel very easy.'; END IF;
        v_sport := 'bike';
      ELSE
        IF i = 30 THEN v_session := 'IRONMAN 70.3 DURBAN'; v_duration := NULL; v_cue := 'Race day. Follow the official athlete guide and your rehearsed plan.';
        ELSE v_session := format('Long easy run/walk %s min%s', v_sun[i], CASE WHEN v_optional_swim[i] > 0 THEN format(' + optional easy swim %s min', v_optional_swim[i]) ELSE '' END); v_duration := v_sun[i]; v_cue := 'Keep this genuinely easy. Shorten it if fatigue or pain changes your movement.'; END IF;
        v_sport := 'run';
      END IF;
      INSERT INTO public.training_sessions (product_id, week_id, week_number, day_of_week, sport, title, duration_min, coach_notes, objective, sort_order)
      SELECT pid, wid, i, d, v_sport, v_session, v_duration, v_cue, v_objective[i], d
      WHERE NOT EXISTS (SELECT 1 FROM public.training_sessions WHERE product_id = pid AND week_number = i AND day_of_week = d AND sort_order = d);
    END LOOP;
  END LOOP;
END $$;
