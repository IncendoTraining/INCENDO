/*
# Seed the Triathlon Foundations – 12-week daily sessions

1. Purpose
- Adds the seven daily sessions (Monday to Sunday) for all 12 weeks of the starter pack, copied
  from the supplied PDF, so athletes can open each day and mark it complete.
- Repeated PDF wording (swim safety line, strength circuit, bike ride structure, rest day) is
  built from short templates.

2. Modified tables
- `training_sessions`: 84 rows (title, sport, duration, session details, coach's cue).

3. Security
- No changes to RLS, policies or grants.

4. Notes
1. Idempotent: a session is only inserted when that week/day does not exist yet.
*/
INSERT INTO training_sessions (product_id, week_id, week_number, day_of_week, sport, title, duration_min, main_set, coach_notes, sort_order)
SELECT 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12', wk.id, v.w, v.d, v.sp, v.t, v.dm,
  CASE split_part(v.ms,'|',1)
    WHEN 'SW' THEN 'Swim: ' || split_part(v.ms,'|',2) || ' Rest at the wall whenever needed. Use relaxed breathing and stop the set before your technique breaks down.'
    WHEN 'ST' THEN split_part(v.ms,'|',2) || ' min of controlled bodyweight movement: ' || split_part(v.ms,'|',3) || ' round(s) of 8 sit-to-stands or squats, 10 glute bridges, 10 calf raises, 6 supported split squats each side, 6 bird dogs each side and 8 wall push-ups. Rest as needed; use a smaller range if needed.'
    WHEN 'BK' THEN 'Ride for ' || split_part(v.ms,'|',2) || ' min: 5 min very easy to settle in, ' || split_part(v.ms,'|',3) || ' min comfortable riding at RPE 2-3, then 5 min easy. ' || split_part(v.ms,'|',4) || ' You may use a stationary bike or a quiet, safe route.'
    WHEN 'REST' THEN 'No structured training. A relaxed walk is fine if you feel like moving.'
    ELSE v.ms
  END,
  COALESCE(c.txt, v.cn), v.d
FROM (VALUES
 (1,0,'rest','Complete Rest',NULL::int,'No structured training. Use the day to organise your week and check that your equipment is comfortable.','X'),
 (1,1,'swim','Swim 20 min | 400 m',20,'SW|100 m easy (break into shorter lengths if needed); 4 x 25 m simple drills (20 sec rest); 4 x 25 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Take as much rest as you need. Focus on feeling comfortable in the water.'),
 (1,2,'run','Run/walk 20 min',20,'5 min comfortable walk to warm up. 6 x 1 min very easy jog + 1 min walk. Finish with 3 min easy walking. Keep the jogging very light and the walking purposeful but comfortable. If you cannot keep the effort easy, walk for longer.','Keep the jog gentle. You should be able to speak comfortably.'),
 (1,3,'strength','Optional strength 15 min',15,'One easy round of 8 sit-to-stands, 10 glute bridges, 10 calf raises, 6 bird dogs each side and 8 wall push-ups. Skip any movement that feels uncomfortable.','This is an introduction to movement, not a hard workout.'),
 (1,4,'rest','Rest',NULL,'Complete rest. If you feel stiff, a few minutes of gentle mobility is enough.','X'),
 (1,5,'bike','Bike 30 min',30,'BK|30|20|Practice relaxed posture and smooth pedalling.','Check your helmet, tyres and brakes before you start. Finish feeling comfortable.'),
 (1,6,'recovery','Optional walk 15-20 min',20,'A gentle walk at a comfortable pace, or complete rest. This session is optional.','You do not need to earn recovery. Skip this session if you feel tired.'),

 (2,0,'rest','Complete Rest',NULL,'REST','X'),
 (2,1,'swim','Swim 25 min | 450 m',25,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 3 x 50 m easy swimming (20 sec rest); 100 m easy cool-down.','Move calmly from one length to the next. Rest before you feel rushed.'),
 (2,2,'run','Run/walk 22 min',22,'5 min comfortable walk; 6 x 1 min very easy jog + 1 min walk; 5 min easy walking to finish. Keep the session relaxed.','The jog is deliberately gentle. Walking is part of the session, not a break from the plan.'),
 (2,3,'strength','Strength 15 min',15,'ST|15|1','S'),
 (2,4,'rest','Complete Rest',NULL,'No second swim yet. Use the extra day to recover and build confidence in the routine.','X'),
 (2,5,'bike','Bike 35 min',35,'BK|35|25|Try changing to an easier gear before a hill or when cadence slows.','Keep the effort light and predictable. Choose a safe route or indoor bike.'),
 (2,6,'recovery','Optional walk 20 min',20,'A comfortable 20 min walk, or rest. Keep the pace easy enough to hold a conversation.','Finish feeling refreshed. Do not turn this into a fitness test.'),

 (3,0,'rest','Complete Rest',NULL,'REST','X'),
 (3,1,'swim','Swim 25 min | 500 m',25,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Stay relaxed and allow the stroke to settle. Take additional rest between repeats.'),
 (3,2,'run','Run/walk 25 min',25,'5 min comfortable walk; 8 x 1 min very easy jog + 1 min walk; 4 min easy walking to finish.','Use the walk sections to regain relaxed breathing. Do not speed up the jogs.'),
 (3,3,'strength','Strength 18 min',18,'ST|18|1','S'),
 (3,4,'swim','Swim 15 min | 300 m',15,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 2 x 25 m relaxed swimming; 50 m easy cool-down.','A second short swim is about familiarity. Stop while the session still feels easy.'),
 (3,5,'bike','Bike 40 min',40,'BK|40|30|Practice looking ahead and keeping your shoulders relaxed.','Choose a quiet route or stationary bike. Smooth and safe is the priority.'),
 (3,6,'recovery','Optional easy walk 20 min',20,'Walk comfortably for up to 20 min, or rest. Keep this separate from the planned run session.','Skip the walk if you need more recovery.'),

 (4,0,'rest','Complete Rest',NULL,'REST','X'),
 (4,1,'swim','Swim 30 min | 600 m',30,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m steady relaxed swimming (20 sec rest); 2 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Keep the stroke long and relaxed. The pull buoy is optional; leave it out if it does not feel comfortable.'),
 (4,2,'run','Run/walk 25 min',25,'5 min comfortable walk; 6 x 2 min easy jog + 1 min walk; 2 min easy walking to finish.','Keep your steps light and your breathing controlled. Walk for longer whenever needed.'),
 (4,3,'strength','Strength 20 min',20,'ST|20|2','S'),
 (4,4,'swim','Swim 20 min | 400 m',20,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 2 x 50 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Focus on one simple skill from Tuesday. Keep the session light.'),
 (4,5,'bike','Bike 45 min',45,'BK|45|35|Practice using the gears to keep pedalling smooth and comfortable.','Stay at RPE 2-3. Do not chase speed or distance.'),
 (4,6,'run','Optional run/walk 15 min',15,'If Wednesday felt comfortable and you have recovered well, walk 3 min, then alternate 1 min easy jog and 1 min walk for 8 min, followed by 4 min easy walking. Otherwise take a relaxed walk or rest.','The Sunday session is optional. Skip it if you feel any accumulating soreness.'),

 (5,0,'rest','Complete Rest',NULL,'REST','X'),
 (5,1,'swim','Swim 30 min | 650 m',30,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 2 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Keep breathing steady. Rest longer if you begin to rush the stroke.'),
 (5,2,'run','Run/walk 28 min',28,'5 min comfortable walk; 7 x 2 min easy jog + 1 min walk; 2 min easy walking to finish.','The jog remains easy. If form becomes strained, replace the next jog with walking.'),
 (5,3,'strength','Strength 20 min',20,'ST|20|2','S'),
 (5,4,'swim','Swim 20 min | 450 m',20,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 3 x 50 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Choose one skill to focus on, such as relaxed exhalation or body position.'),
 (5,5,'bike','Bike 50 min',50,'BK|50|40|Ride seated for most of the session and practice smooth gear changes.','Keep the route safe and the effort easy. A stationary bike is fine.'),
 (5,6,'bike','Optional easy spin 20 min',20,'If you feel recovered, add 20 min very easy cycling at RPE 2. Use a stationary bike or a quiet safe route. Otherwise rest.','This is a light familiarisation ride, not a second endurance session.'),

 (6,0,'rest','Complete Rest',NULL,'REST','X'),
 (6,1,'swim','Swim 35 min | 700 m',35,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 3 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Use rest to keep every length relaxed. Do not force a longer stroke if it affects breathing.'),
 (6,2,'run','Run/walk 30 min',30,'5 min comfortable walk; 8 x 2 min easy jog + 1 min walk; 1 min easy walking to finish.','Run only as quickly as you can while keeping your breathing calm.'),
 (6,3,'strength','Strength 20 min',20,'ST|20|2','S'),
 (6,4,'swim','Swim 25 min | 500 m',25,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Aim for repeatable technique, not faster swimming.'),
 (6,5,'bike','Bike 55 min',55,'BK|55|45|Practice a comfortable cadence and notice how your body feels after 30 minutes.','Stay controlled throughout. Drink to thirst and avoid pushing up hills.'),
 (6,6,'run','Optional run/walk 20 min',20,'If you are recovering well, walk 5 min, then alternate 1 min easy jog and 1 min walk for 10 min, and walk easily to 20 min. Otherwise rest.','This is a short second opportunity to practice relaxed movement. It is not compulsory.'),

 (7,0,'rest','Complete Rest',NULL,'REST','X'),
 (7,1,'swim','Swim 30 min | 600 m',30,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 3 x 50 m relaxed swimming (20 sec rest); 2 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Let the session feel easier than last week. Take extra rest.'),
 (7,2,'run','Run/walk 25 min',25,'5 min comfortable walk; 6 x 90 sec easy jog + 90 sec walk; 2 min easy walking to finish.','Keep the jogs relaxed. This is a lighter week, so resist the urge to add more.'),
 (7,3,'strength','Light strength 15 min',15,'ST|15|1','S'),
 (7,4,'swim','Swim 20 min | 400 m',20,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 2 x 50 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Leave the pool feeling fresh. Technique and comfort are the only goals.'),
 (7,5,'bike','Bike 45 min',45,'BK|45|35|Ride smoothly and avoid pushing the pace.','Finish with plenty in reserve.'),
 (7,6,'recovery','Optional walk 20 min',20,'Take a relaxed 20 min walk or rest completely.','Use the lighter week to arrive fresher for the next block.'),

 (8,0,'rest','Complete Rest',NULL,'REST','X'),
 (8,1,'swim','Swim 35 min | 750 m',35,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 75 m relaxed swimming (20-30 sec rest); 2 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Keep the 75 m repeats comfortable. Break them into shorter lengths if needed.'),
 (8,2,'run','Run/walk 30 min',30,'5 min comfortable walk; 8 x 2 min easy jog + 1 min walk; 1 min easy walking to finish.','Use the walk sections to reset your breathing. Do not try to run through fatigue.'),
 (8,3,'strength','Strength 20 min',20,'ST|20|2','S'),
 (8,4,'swim','Swim 25 min | 500 m',25,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Work on the same simple skill as Tuesday and notice what feels easier.'),
 (8,5,'bike','Bike 1h',60,'BK|60|50|Practice changing gears early and keeping a comfortable pedalling rhythm.','Keep the whole ride at RPE 2-3. Take a short stop if you need to.'),
 (8,6,'run','Optional run/walk 20 min',20,'If you are fresh, walk 5 min, then alternate 1 min easy jog and 1 min walk for 10 min, followed by easy walking to 20 min. Otherwise rest.','Do not add this session if you have lingering soreness from Wednesday.'),

 (9,0,'rest','Complete Rest',NULL,'REST','X'),
 (9,1,'swim','Swim 35 min | 800 m',35,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 75 m relaxed swimming (20-30 sec rest); 3 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Let the breathing stay relaxed. If 75 m is too long, split each repeat into shorter lengths.'),
 (9,2,'run','Run/walk 32 min',32,'5 min comfortable walk; 8 x 2 min easy jog + 1 min walk; 3 min easy walking to finish.','Keep the same comfortable effort from the first repetition to the last.'),
 (9,3,'strength','Strength 20 min',20,'ST|20|2','S'),
 (9,4,'swim','Swim 25 min | 550 m',25,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 3 x 50 m relaxed swimming (20 sec rest); 2 x 50 m easy swimming; 100 m easy cool-down.','Focus on relaxed exhalation and a steady body position.'),
 (9,5,'bike','Bike 1h 05min',65,'BK|65|55|Practice a smooth start and finish, and avoid sudden changes in effort.','Stay at RPE 2-3. Take a safe short break if required.'),
 (9,6,'bike','Optional easy spin 20 min',20,'Complete 20 min very easy cycling at RPE 2, preferably on a stationary bike or quiet safe route. Otherwise rest.','Use this to practice relaxed pedalling, not to add training load.'),

 (10,0,'rest','Complete Rest',NULL,'REST','X'),
 (10,1,'swim','Swim 40 min | 850 m',40,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 100 m relaxed swimming (20-30 sec rest); 2 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Keep every 100 m repeat relaxed. You may split the repeats into 50 m sections as needed.'),
 (10,2,'run','Run/walk 35 min',35,'6 min comfortable walk; 8 x 2 min easy jog + 1 min walk; 5 min easy walking to finish.','Let the effort remain easy. If your stride changes or discomfort appears, switch to walking or stop.'),
 (10,3,'strength','Strength 20-25 min',22,'ST|22|2','S'),
 (10,4,'swim','Swim 30 min | 600 m',30,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 2 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Stay patient with technique. Good lengths matter more than total distance.'),
 (10,5,'bike','Bike 1h 10min',70,'BK|70|60|Practice a steady, comfortable position and check how your hands, shoulders and back feel.','The ride should remain easy. Adjust your position or stop if you feel pain or unsafe.'),
 (10,6,'run','Optional run/walk 20 min',20,'If you are recovering well, complete 5 min walking, 10 min alternating 1 min easy jog and 1 min walk, then 5 min easy walking. Otherwise rest.','You should finish feeling comfortable and in control.'),

 (11,0,'rest','Complete Rest',NULL,'REST','X'),
 (11,1,'swim','Swim 35 min | 800 m',35,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 75 m relaxed swimming (20-30 sec rest); 2 x 50 m pull buoy (20 sec rest); 150 m easy cool-down.','Keep the session smooth and relaxed. The aim is to practice, not to test distance or speed.'),
 (11,2,'run','Run/walk 32 min',32,'6 min comfortable walk; 7 x 2 min easy jog + 1 min walk; 5 min easy walking to finish.','This is a lighter week. Keep the same easy effort and stop if discomfort changes your stride.'),
 (11,3,'strength','Light strength 15-20 min',18,'ST|18|1','S'),
 (11,4,'swim','Swim 25 min | 500 m',25,'SW|100 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 100 m easy cool-down.','Relax and focus on the feel of the water. Take extra rest between lengths.'),
 (11,5,'bike','Bike 1h',60,'BK|60|50|Keep the ride comfortable and use the time to practice smooth gear changes.','Do not add extra distance. Finish feeling that you could comfortably ride again.'),
 (11,6,'recovery','Optional walk 20 min',20,'Choose a relaxed walk or complete rest.','Review your energy and motivation before the final week.'),

 (12,0,'rest','Complete Rest',NULL,'REST','X'),
 (12,1,'swim','Swim 40 min | 950 m',40,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 100 m relaxed swimming (20-30 sec rest); 4 x 50 m pull buoy or easy swimming (20 sec rest); 100 m easy cool-down.','Keep the repeats comfortable and technique-led. Shorten them if you begin to lose control of your breathing.'),
 (12,2,'run','Run/walk 35 min',35,'5 min comfortable walk; 8 x 2 min easy jog + 1 min walk; 6 min easy walking to finish.','Notice how your run/walk rhythm feels compared with Week 1. There is no pace target.'),
 (12,3,'strength','Strength 20 min',20,'ST|20|2','S'),
 (12,4,'swim','Swim 30 min | 650 m',30,'SW|150 m easy; 4 x 25 m drills (20 sec rest); 4 x 50 m relaxed swimming (20 sec rest); 2 x 50 m pull buoy (20 sec rest); 100 m easy cool-down.','Finish feeling comfortable. Use the session to enjoy the progress you have made.'),
 (12,5,'bike','Bike 1h 15min',75,'BK|75|65|Ride in a comfortable gear and take a safe pause if required.','Keep the whole ride at RPE 2-3. You should finish feeling positive, not depleted.'),
 (12,6,'recovery','Optional easy session 20-25 min',25,'Choose one: an easy 20-25 min walk/jog using comfortable intervals, or a 20-25 min very easy bike spin. Do not do both. Rest if you are tired.','Celebrate consistency, not speed or distance. Choose the option that leaves you feeling good.')
) AS v(w, d, sp, t, dm, ms, cn)
LEFT JOIN (VALUES
 ('X','Rest is part of the plan. Do not add make-up sessions.'),
 ('S','Move slowly and comfortably. Technique matters more than the number of repetitions.')
) AS c(k, txt) ON c.k = v.cn
JOIN training_weeks wk ON wk.product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND wk.week_number = v.w
WHERE NOT EXISTS (
  SELECT 1 FROM training_sessions s
  WHERE s.product_id = 'c3f8b2d1-5e6a-4b7c-8d9e-3f4a5b6c7d12' AND s.week_number = v.w AND s.day_of_week = v.d
);
