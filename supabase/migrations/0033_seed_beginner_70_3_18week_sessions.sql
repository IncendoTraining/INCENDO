/*
# Seed the Beginner 70.3 – 18-week daily sessions

1. Purpose
- Adds the seven daily sessions (Monday to Sunday) for all 18 weeks of the 18-week plan,
  copied from the supplied PDF, so athletes can open each day and mark it complete.
- Repeated wording from the PDF (long ride, long run, rest day, swim sets, strength) is
  built from short templates so each row stays readable.

2. Modified tables
- `training_sessions`: 126 rows (title, sport, duration, session details, coach's cue).

3. Security
- No changes to RLS, policies or grants.

4. Notes
1. Idempotent: a session is only inserted when that week/day does not exist yet.
*/
INSERT INTO training_sessions (product_id, week_id, week_number, day_of_week, sport, title, duration_min, main_set, coach_notes, sort_order)
SELECT 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18', wk.id, v.w, v.d, v.sp, v.t, v.dm,
  CASE split_part(v.ms,'|',1)
    WHEN 'M' THEN 'Swim: ' || split_part(v.ms,'|',2) || ' m easy swim; ' || split_part(v.ms,'|',3) || ' x 50 m drills (20 sec rest); '
      || CASE WHEN split_part(v.ms,'|',4) <> '' THEN split_part(v.ms,'|',4) || ' m easy aerobic @ RPE 3-4 (20 sec rest); ' ELSE '' END
      || split_part(v.ms,'|',5) || ' m pull buoy, focus on a strong catch and pull through (20 sec rest); 100 m easy cool-down.'
    WHEN 'T' THEN 'Swim: ' || split_part(v.ms,'|',2) || ' m easy; ' || split_part(v.ms,'|',3) || ' x 50 m drills (20 sec rest); '
      || CASE WHEN split_part(v.ms,'|',4) <> '' THEN split_part(v.ms,'|',4) || ' x 50 m @ RPE 6-8, 35-40 sec rest; ' ELSE '' END
      || split_part(v.ms,'|',5) || ' x 200 m steady @ RPE 4 (20-30 sec rest); ' || split_part(v.ms,'|',6) || ' x 50 m pull buoy, focus on a strong catch and pull through; 100 m easy cool-down.'
    WHEN 'BE' THEN '10 min easy warm-up @ RPE 2-3; ' || split_part(v.ms,'|',2) || ' min continuous @ RPE 3-4; 10 min easy cool-down @ RPE 2-3.'
    WHEN 'BI' THEN '15 min easy warm-up @ RPE 2-3; ' || split_part(v.ms,'|',2) || ' @ RPE 5-6 with ' || split_part(v.ms,'|',3) || ' min easy @ RPE 2-3 between repetitions; ride easily at RPE 3-4 between efforts and cool down to ' || split_part(v.ms,'|',4) || ' min total.'
    WHEN 'RE' THEN '5-10 min easy walk/jog, then relaxed conversational running or run/walk to ' || split_part(v.ms,'|',2) || ' min total. Keep the pace comfortable.'
    WHEN 'RI' THEN '10 min easy walk/jog; ' || split_part(v.ms,'|',2) || ' controlled @ RPE 5-6 with ' || split_part(v.ms,'|',3) || ' very easy jog/walk between repetitions; continue very easy running or run/walk to ' || split_part(v.ms,'|',4) || ' min total.'
    WHEN 'LB' THEN 'Ride for ' || split_part(v.ms,'|',2) || ' predominantly at RPE 3-4. Start controlled, keep effort even and practice regular drinking and fuelling. Avoid surges and use a comfortable cadence.'
      || CASE WHEN split_part(v.ms,'|',3) <> '' THEN ' After the bike, add an optional ' || split_part(v.ms,'|',3) || ' min very easy brick jog/walk if you feel good. This is additional to the bike time.' ELSE '' END
    WHEN 'LR' THEN 'Easy conversational run or run/walk for ' || split_part(v.ms,'|',2) || '. Keep the first half especially relaxed; use walk breaks whenever useful and shorten the session if fatigue changes your stride.'
    WHEN 'REST' THEN 'No training. Prioritise sleep, regular meals and hydration. Complete rest.'
    ELSE v.ms
  END
  || CASE v.st
    WHEN '10' THEN E'\n\nStrength: 10 min - light, controlled bodyweight work: squat or sit-to-stand, glute bridge, calf raise and trunk control.'
    WHEN '15' THEN E'\n\nStrength: 15 min - light, controlled bodyweight work: squat or sit-to-stand, glute bridge, calf raise and trunk control.'
    WHEN '20' THEN E'\n\nStrength: 20 min - controlled bodyweight work: squat or sit-to-stand, glute bridge, calf raise, supported split squat and dead bug.'
    WHEN 'NONE' THEN E'\n\nNo strength session this week.'
    ELSE ''
  END,
  COALESCE(c.txt, v.cn), v.d
FROM (VALUES
 (1,0,'swim','Swim 25 min + strength 15 min | 750 m',40,'M|150|4|100|4 x 50','15','S1'),
 (1,1,'bike','Bike 1h',60,'BE|40',NULL,'B1'),
 (1,2,'run','Run 40 min',40,'RE|40',NULL,'R1'),
 (1,3,'swim','Swim 35 min | 1300 m',35,'T|200|4||3|4',NULL,'T1'),
 (1,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (1,5,'bike','Long bike 1h 30min',90,'LB|1h 30min|',NULL,'LB'),
 (1,6,'run','Easy long run 30 min',30,'LR|30 min',NULL,'LR'),

 (2,0,'swim','Swim 25 min + strength 20 min | 850 m',45,'M|150|4||4 x 100','20','S1'),
 (2,1,'bike','Bike 1h 05min',65,'BI|2 x 5 min|3|65',NULL,'B2'),
 (2,2,'run','Run 45 min',45,'RI|4 x 2 min|1 min|45',NULL,'R2'),
 (2,3,'swim','Swim 40 min | 1500 m',40,'T|200|4||4|4',NULL,'T1'),
 (2,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (2,5,'bike','Long bike 1h 40min',100,'LB|1h 40min|',NULL,'LB'),
 (2,6,'run','Easy long run 35 min',35,'LR|35 min',NULL,'LR'),

 (3,0,'swim','Swim 25 min + strength 15 min | 850 m',40,'M|150|4|200|4 x 50','15','S1'),
 (3,1,'bike','Bike 1h 10min',70,'BI|3 x 5 min|3|70',NULL,'B2'),
 (3,2,'run','Run 50 min',50,'RI|5 x 2 min|1 min|50',NULL,'R2'),
 (3,3,'swim','Swim 40 min | 1600 m',40,'T|200|4||4|6',NULL,'T1'),
 (3,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (3,5,'bike','Long bike 1h 50min',110,'LB|1h 50min|',NULL,'LB'),
 (3,6,'run','Easy long run 40 min',40,'LR|40 min',NULL,'LR'),

 (4,0,'swim','Swim 30 min + strength 20 min | 1000 m',50,'M|200|4|100|4 x 100','20','S1'),
 (4,1,'bike','Bike 1h 05min',65,'BI|2 x 5 min|3|65',NULL,'B2'),
 (4,2,'run','Run 45 min',45,'RE|45',NULL,'R1'),
 (4,3,'swim','Swim 35 min | 1300 m',35,'T|200|4||3|4',NULL,'T1'),
 (4,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (4,5,'bike','Long bike 1h 55min',115,'LB|1h 55min|',NULL,'LB'),
 (4,6,'run','Easy long run 45 min',45,'LR|45 min',NULL,'LR'),

 (5,0,'swim','Swim 30 min + strength 20 min | 1000 m',50,'M|200|4|300|4 x 50','20','S1'),
 (5,1,'bike','Bike 1h 15min',75,'BI|2 x 10 min|5|75',NULL,'B2'),
 (5,2,'run','Run 50 min',50,'RI|3 x 5 min|2-3 min|50',NULL,'R3'),
 (5,3,'swim','Swim 45 min | 1600 m',45,'T|300|4||4|4',NULL,'T1'),
 (5,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (5,5,'bike','Long bike 2h 05min',125,'LB|2h 05min|',NULL,'LB'),
 (5,6,'run','Easy long run 50 min',50,'LR|50 min',NULL,'LR'),

 (6,0,'swim','Swim 35 min + strength 20 min | 1100 m',55,'M|200|4|200|4 x 100','20','S1'),
 (6,1,'bike','Bike 1h 20min',80,'BI|3 x 5 min|3|80',NULL,'B2'),
 (6,2,'run','Run 55 min',55,'RI|4 x 2 min|1 min|55',NULL,'R2'),
 (6,3,'swim','Swim 50 min | 1800 m',50,'T|300|4||5|4',NULL,'T1'),
 (6,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (6,5,'bike','Long bike 2h 15min',135,'LB|2h 15min|',NULL,'LB'),
 (6,6,'run','Easy long run 55 min',55,'LR|55 min',NULL,'LR'),

 (7,0,'swim','Swim 30 min + strength 15 min | 800 m',45,'M|200|4|100|4 x 50','15','S1'),
 (7,1,'bike','Bike 1h',60,'BE|40',NULL,'B1'),
 (7,2,'run','Run 40 min',40,'RE|40',NULL,'R1'),
 (7,3,'swim','Swim 45 min | 1500 m',45,'T|200|4||4|4',NULL,'T1'),
 (7,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (7,5,'bike','Long bike 1h 40min',100,'LB|1h 40min|',NULL,'LB'),
 (7,6,'run','Easy long run 40 min',40,'LR|40 min',NULL,'LR'),

 (8,0,'swim','Swim 35 min + strength 20 min | 1100 m',55,'M|200|4|200|4 x 100','20','S1'),
 (8,1,'bike','Bike 1h 25min',85,'BI|3 x 10 min|5|85',NULL,'B2'),
 (8,2,'run','Run 60 min',60,'RI|4 x 5 min|2-3 min|60',NULL,'R3'),
 (8,3,'swim','Swim 55 min | 2000 m',55,'T|300|4||5|8',NULL,'T1'),
 (8,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (8,5,'bike','Long bike 2h 15min + optional short brick',135,'LB|2h 15min|10',NULL,'LB'),
 (8,6,'run','Easy long run 1h',60,'LR|1h',NULL,'LR'),

 (9,0,'swim','Swim 35 min + strength 20 min | 1000 m',55,'M|200|6|200|4 x 50','20','S1'),
 (9,1,'bike','Bike 1h 30min',90,'BI|2 x 10 min|5|90',NULL,'B2'),
 (9,2,'run','Run 60 min',60,'RI|6 x 2 min|1 min|60',NULL,'R2'),
 (9,3,'swim','Swim 60 min | 2200 m',60,'T|300|4||7|4',NULL,'T1'),
 (9,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (9,5,'bike','Long bike 2h 25min + optional short brick',145,'LB|2h 25min|10',NULL,'LB'),
 (9,6,'run','Easy long run 1h 10min',70,'LR|1h 10min',NULL,'LR'),

 (10,0,'swim','Swim 40 min + strength 20 min | 1400 m',60,'M|200|6|400|4 x 100','20','S1'),
 (10,1,'bike','Bike 1h 30min',90,'BI|3 x 5 min|3|90',NULL,'B2'),
 (10,2,'run','Run 65 min',65,'RI|4 x 5 min|2-3 min|65',NULL,'R3'),
 (10,3,'swim','Swim 65 min | 2300 m',65,'T|300|6||6|8',NULL,'T1'),
 (10,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (10,5,'bike','Long bike 2h 35min + optional short brick',155,'LB|2h 35min|10',NULL,'LB'),
 (10,6,'run','Easy long run 1h 20min',80,'LR|1h 20min',NULL,'LR'),

 (11,0,'swim','Swim 30 min + strength 15 min | 800 m',45,'M|200|4|100|4 x 50','15','S1'),
 (11,1,'bike','Bike 1h 05min',65,'BE|45',NULL,'B1'),
 (11,2,'run','Run 45 min',45,'RE|45',NULL,'R1'),
 (11,3,'swim','Swim 45 min | 1500 m',45,'T|200|4||4|4',NULL,'T1'),
 (11,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (11,5,'bike','Long bike 1h 50min + optional short brick',110,'LB|1h 50min|15',NULL,'LB'),
 (11,6,'run','Easy long run 55 min',55,'LR|55 min',NULL,'LR'),

 (12,0,'swim','Swim 40 min + strength 20 min | 1300 m',60,'M|200|6|300|4 x 100','20','S1'),
 (12,1,'bike','Bike 1h 35min',95,'BI|3 x 10 min|5|95',NULL,'B2'),
 (12,2,'run','Run 65 min',65,'RI|4 x 5 min|2-3 min|65',NULL,'R3'),
 (12,3,'swim','Swim 1h 05min | 2500 m',65,'T|300|6|6|6|6',NULL,'T2'),
 (12,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (12,5,'bike','Long bike 2h 35min + optional short brick',155,'LB|2h 35min|10',NULL,'LB'),
 (12,6,'run','Easy long run 1h 25min',85,'LR|1h 25min',NULL,'LR'),

 (13,0,'swim','Swim 40 min + strength 20 min | 1200 m',60,'M|200|6|400|4 x 50','20','S1'),
 (13,1,'bike','Bike 1h 35min',95,'15 min easy warm-up @ RPE 2-3; 2 x 10 min @ RPE 5-6 with 5 min easy between, then 2 x 5 min @ RPE 5-6 with 3 min easy between; ride easily at RPE 3-4 between efforts and cool down to 95 min total.',NULL,'B2'),
 (13,2,'run','Run 70 min',70,'RI|6 x 2 min|1 min|70',NULL,'R2'),
 (13,3,'swim','Swim 1h 10min | 2700 m',70,'T|300|6|8|7|4',NULL,'T2'),
 (13,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (13,5,'bike','Long bike 2h 45min + optional short brick',165,'LB|2h 45min|15',NULL,'LB'),
 (13,6,'run','Easy long run 1h 35min',95,'LR|1h 35min',NULL,'LR'),

 (14,0,'swim','Swim 40 min + strength 20 min | 1400 m',60,'M|200|6|400|4 x 100','20','S1'),
 (14,1,'bike','Bike 1h 40min',100,'BI|3 x 10 min|5|100',NULL,'B2'),
 (14,2,'run','Run 70 min',70,'RI|4 x 5 min|2-3 min|70',NULL,'R3'),
 (14,3,'swim','Swim 1h 10min | 2800 m',70,'T|300|6|8|7|6',NULL,'T2'),
 (14,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (14,5,'bike','Long bike 3h + optional short brick',180,'LB|3h|15',NULL,'LB'),
 (14,6,'run','Easy long run 1h 40min',100,'LR|1h 40min',NULL,'LR'),

 (15,0,'swim','Swim 45 min + strength 20 min | 1500 m',65,'M|200|6|700|4 x 50','20','S1'),
 (15,1,'bike','Bike 1h 30min',90,'BI|3 x 10 min|5|90',NULL,'B2'),
 (15,2,'run','Run 70 min',70,'RI|5 x 2 min|1 min|70',NULL,'R2'),
 (15,3,'swim','Swim 1h 15min | 3000 m',75,'T|300|6|8|8|6',NULL,'T2'),
 (15,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (15,5,'bike','Long bike 3h + optional short brick',180,'LB|3h|15',NULL,'LB'),
 (15,6,'run','Easy long run 1h 45min',105,'LR|1h 45min',NULL,'LR'),

 (16,0,'swim','Swim 30 min + strength 15 min | 1000 m',45,'M|200|4|100|4 x 100','15','S1'),
 (16,1,'bike','Bike 1h',60,'BI|2 x 5 min|3|60',NULL,'B2'),
 (16,2,'run','Run 45 min',45,'RE|45',NULL,'R1'),
 (16,3,'swim','Swim 55 min | 1700 m',55,'T|200|4||5|4',NULL,'Keep the swim relaxed with smooth technique. Any faster swimming should feel controlled and leave you fresh.'),
 (16,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (16,5,'bike','Long bike 2h',120,'LB|2h|',NULL,'LB'),
 (16,6,'run','Easy long run 1h 10min',70,'LR|1h 10min',NULL,'LR'),

 (17,0,'swim','Swim 25 min + strength 10 min | 750 m',35,'M|150|4|100|4 x 50','10','S1'),
 (17,1,'bike','Bike 45 min',45,'BI|2 x 5 min|3|45',NULL,'B2'),
 (17,2,'run','Run 30 min',30,'RE|30',NULL,'R1'),
 (17,3,'swim','Swim 45 min | 1300 m',45,'T|200|4||3|4',NULL,'Keep the swim easy and comfortable. Finish feeling fresh and ready for race week.'),
 (17,4,'rest','Complete Rest',NULL,'REST',NULL,'X'),
 (17,5,'bike','Long bike 1h 15min',75,'LB|1h 15min|',NULL,'LB'),
 (17,6,'run','Easy long run 40 min',40,'LR|40 min',NULL,'LR'),

 (18,0,'swim','Swim 20 min | 700 m',20,'Swim: 200 m easy; 4 x 50 m drills (20 sec rest); 4 x 50 m smooth @ RPE 3 (20 sec rest); 100 m easy cool-down.','NONE','Finish feeling fresh. Nothing should feel like a test.'),
 (18,1,'bike','Bike 45 min',45,'10 min easy @ RPE 2-3, 25 min smooth aerobic riding @ RPE 3-4, 10 min easy. Check comfort and equipment; do not test fitness.',NULL,'Keep the ride relaxed and finish with fresh legs.'),
 (18,2,'run','Run 20 min',20,'5 min easy walk/jog followed by 15 min very easy running or run/walk. Keep the entire session relaxed.',NULL,'Finish feeling fresher than when you started. No strides or testing.'),
 (18,3,'swim','Swim 15 min | 500 m',15,'Swim: 100 m easy; 4 x 50 m relaxed drills (20 sec rest); 2 x 50 m smooth @ RPE 3 (20 sec rest); 100 m easy cool-down. Keep the whole swim light and controlled.',NULL,'Focus on relaxed breathing and smooth technique. Finish feeling fresh; this is a short loosen-up, not a workout.'),
 (18,4,'rest','Complete Rest',NULL,'Rest and travel. No training today.',NULL,'Protect your legs and prioritise rest. Do not add a workout or make-up session.'),
 (18,5,'recovery','Pre-race Day | Optional Check',NULL,'Rest and travel. When logistics allow, complete a 10-15 min easy bike check to confirm the gears and brakes work, then a 5-10 min very easy shake-out jog. An optional 5-10 min loosen-up swim is fine. This is an equipment check, not a workout.',NULL,'Stay relaxed, do not test yourself and protect your legs. Stop while you still feel fresh.'),
 (18,6,'race','70.3 Race Day',NULL,'Race day. Follow your practiced plan: start the swim calmly, ride patiently and fuel from the beginning, then begin the run conservatively. Use your planned walk breaks and follow event instructions.',NULL,'Good luck and have fun.')
) AS v(w, d, sp, t, dm, ms, st, cn)
LEFT JOIN (VALUES
 ('S1','Swim with a strong catch and relaxed technique. Strength should support durability, not create soreness.'),
 ('B1','Keep cadence smooth and effort controlled. Use RPE, not speed, to judge the ride.'),
 ('B2','Keep each effort smooth and controlled at RPE 5-6. Take the full easy recovery and finish feeling you could do more.'),
 ('R1','Keep the effort conversational. Use walk breaks whenever useful and shorten the session if your stride changes.'),
 ('R2','Keep each repetition controlled at RPE 5-6. Recover with 1 min very easy jog/walk and finish with good form.'),
 ('R3','Keep each repetition controlled at RPE 5-6. Recover with 2-3 min very easy jog/walk and finish with good form.'),
 ('T1','Focus on relaxed breathing, a strong catch and consistent technique. Take extra rest if needed.'),
 ('T2','Complete the 50 m efforts after the drills while you are fresh. Build speed with control and finish technically sharp, not fatigued.'),
 ('X','Protect the rest day. Do not add make-up sessions.'),
 ('LB','Fuel before you feel empty. Keep the bike controlled so the next day''s run remains manageable.'),
 ('LR','The long run is about time on feet. Keep it easy and do not chase pace.')
) AS c(k, txt) ON c.k = v.cn
JOIN training_weeks wk ON wk.product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND wk.week_number = v.w
WHERE NOT EXISTS (
  SELECT 1 FROM training_sessions s
  WHERE s.product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d18' AND s.week_number = v.w AND s.day_of_week = v.d
);
