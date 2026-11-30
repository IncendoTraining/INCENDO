/*
# Seed 3 long-form educational articles for SEO and beginner education

1. Plain-English explanation
   The Learn page (now public, viewable without an account) had quick tips
   and videos but no full-length articles. Adds 3 long-form, beginner-
   focused articles covering high-search-demand triathlon topics: first
   triathlon training, brick workouts, and race-day nutrition. Written in
   the same coach voice as the existing tip content, published immediately.

2. Notes
   1. content_type = 'article', matching the existing educational_content
      CHECK constraint from migration 0012.
   2. Categories used (Beginner Advice, Training Principles, Nutrition &
      Hydration) are all from the existing LEARN_CATEGORIES list in
      src/lib/learn.ts, so no code change is needed for them to show up
      under the right filter on the Learn page.
   3. Body paragraphs are separated by a blank line, matching how
      LearnDetail.tsx splits item.body on /\n\s*\n/ into paragraphs.
   4. ON CONFLICT is not needed: these are brand-new rows with fresh
      gen_random_uuid() ids. Re-running this file would duplicate the
      articles, so, consistent with other seed migrations in this project,
      it is written as a one-time seed.
*/

INSERT INTO public.educational_content (content_type, category, title, description, body, published) VALUES
('article', 'Beginner Advice', 'How to Train for Your First Triathlon: A Beginner''s Guide', 'Everything a first-time triathlete needs to know before race day — how long to train, how to split your hours across swim, bike and run, and the mistakes that trip up almost every beginner.', 'Signing up for your first triathlon is the easy part. Working out how to actually prepare for it — three sports, one race, and a finish line that suddenly feels a long way off — is where most beginners get stuck. The good news is that triathlon rewards consistency far more than talent, and a sensible beginner plan will get almost anyone to the finish line feeling strong rather than surviving.

How long should you train before your first race?

For a sprint distance triathlon (roughly a 750m swim, 20km bike and 5km run), most beginners need 10 to 12 weeks of structured training if they are already reasonably active, or closer to 16 weeks if they are starting from a low fitness base. That timeline isn''t about building huge fitness from nothing — it''s about giving your body enough repeated exposure to all three disciplines, and enough time to adapt to the specific demands of swimming, cycling and running back to back.

Rushing this stage is the single biggest mistake first-timers make. Trying to compress 12 weeks of preparation into 4 or 5 almost always leads to overuse injuries, because tendons and joints adapt far more slowly than your cardiovascular fitness does.

How to split your training hours across swim, bike and run

As a general starting point for a beginner sprint build, aim for roughly:

Swim: 2 sessions per week, 20 to 30 minutes each
Bike: 2 sessions per week, one shorter and one longer, building toward 45 to 60 minutes
Run: 2 to 3 sessions per week, mostly easy, building toward 30 to 40 minutes
Strength: 1 short session per week, focused on core and single-leg stability

Notice that run frequency is slightly higher than swim or bike. This isn''t an accident — running carries the highest injury risk of the three disciplines for new triathletes, so more frequent, shorter, easier runs tend to build durability better than fewer, harder ones.

If you are a confident swimmer already, you can lean your week more toward bike and run instead. The right split depends on which discipline is currently your weakest, not on which one you enjoy most. It''s tempting to spend extra time on the sport you''re already good at, but the biggest early gains almost always come from the discipline you''re avoiding.

The most common beginner mistakes

Doing too much, too soon. Enthusiasm in the first few weeks is normal, but a sudden jump in training load is the number one cause of injury in new triathletes. As a rough guide, don''t increase your total weekly training time by more than about 10 percent from one week to the next.

Never practising all three sports together. Swimming, then biking, then running in the same session — even just once or twice before race day — teaches your body what it feels like to run on legs that have just been cycling. Skipping this is why so many beginners describe their first race run as "my legs felt like they weren''t mine."

Ignoring transitions. The time between disciplines counts toward your total race time, and a messy, unpractised transition can easily cost several minutes. Practise getting in and out of your wetsuit, and rehearse the exact order you''ll rack your bike, put on your helmet, and change shoes.

Trying new nutrition or gear on race day. Race morning is not the moment to try a new energy gel, a new pair of running shoes, or breakfast you''ve never eaten before a hard session. Test everything in training first.

Treating rest days as optional. Adaptation — the actual process of getting fitter — happens during recovery, not during the session itself. Skipping rest days to fit in extra training usually means getting weaker through fatigue or injury, not stronger.

A simple way to think about race week

In the final 7 to 10 days before your race, training volume should drop noticeably while intensity stays roughly the same. This is called tapering, and it can feel counterintuitive — many beginners worry they''re losing fitness by training less. You aren''t. You''re giving your body the time it needs to absorb everything you''ve built over the previous months, so you arrive on the start line fresh rather than fatigued.

Above all, remember that your first triathlon is a starting point, not a final exam. Almost every triathlete, including those who go on to race at an elite level, can point to a slightly chaotic, nervous first race as the moment they fell in love with the sport. Train consistently, respect your recovery, and trust the process — the rest tends to take care of itself.', true),
('article', 'Training Principles', 'Triathlon Brick Workouts Explained: How to Train Your Legs to Run Off the Bike', 'Why your legs feel so strange on the run after cycling, what a brick workout is, and how to build them into your training so race day doesn''t catch you by surprise.', 'Ask any triathlete about their first race, and most will mention the same thing: the run off the bike felt completely different to any run they''d ever done in training. Heavy legs, an odd floating sensation, a pace that feels far harder than it should. This isn''t a sign that something went wrong. It''s a predictable physiological response to cycling, and it''s exactly what brick workouts are designed to prepare you for.

What is a brick workout?

A brick workout is simply a training session where you do two disciplines back to back, with little or no rest in between — most commonly a bike ride immediately followed by a run. The name is thought to come from the heavy, clumsy feeling in your legs during that first run off the bike, as if you were trying to run with bricks attached to them.

Bricks are one of the few things in triathlon training that can''t really be substituted by swimming, biking or running on their own. You can be a strong standalone cyclist and a strong standalone runner, and still struggle badly the first time you try to do both in the same session, because the specific muscular and neurological adjustment from cycling to running only happens when you actually practise it.

Why your legs feel strange running off the bike

Cycling and running use your leg muscles in different ways. Cycling is a repetitive, fixed motion that works your quads heavily while your hamstrings and glutes do comparatively less. Running demands a much wider range of motion and relies more on your hamstrings, glutes and calves for propulsion and impact absorption.

When you step off the bike and start running, your body has to make that switch almost instantly — from a seated, quad-dominant motion to an upright, full-body running stride — while blood flow is still redistributing and your heart rate is adjusting to a new type of effort. The "heavy legs" feeling is largely this transition happening in real time. The more you practise it, the faster and smoother that switch becomes.

How to build brick workouts into your training

Start short and build gradually. A beginner brick doesn''t need to be long to be effective. Ten to fifteen minutes of running straight off a 30 to 45 minute bike ride is enough to start teaching your body the transition. You can lengthen both the bike and the run over several weeks as your base fitness and confidence grow.

Practise your transition itself, not just the two disciplines. Rack your bike, take off your helmet, change your shoes, and start running exactly as you would on race day. This turns your brick session into a full dress rehearsal rather than just two workouts stapled together.

Keep most bricks at an easy to moderate effort. The goal of a typical brick session is to teach your body the adjustment, not to simulate an all-out race. Save faster, race-pace bricks for closer to your event, once the basic adaptation is already in place.

Aim for one brick session roughly every one to two weeks. You don''t need to do a brick after every single ride — that would add up to a lot of fatigue very quickly. One well-executed brick every week or two, consistently, is more valuable than doing them constantly and arriving at each one too tired to practise good form.

Run on tired legs occasionally, not always. If every single run you do follows a hard bike ride, you risk reinforcing poor running form under fatigue, and you lose the easy, aerobic running that builds your base fitness. Balance brick runs with separate, fresh-legged running sessions too.

A simple brick to try this week

If you''ve never done a structured brick before, start with this: ride at an easy, conversational pace for 30 minutes, then rack your bike and head straight out for a 10 minute run, focusing only on running tall with short, quick steps rather than fighting the heavy-leg feeling. Don''t worry about pace. The purpose of this first session is simply to let your body feel the transition and start adapting to it — the speed will come later, once the adjustment itself stops feeling like a surprise.', true),
('article', 'Nutrition & Hydration', 'What to Eat Before, During and After a Triathlon', 'A practical, race-day nutrition guide for triathletes — what to eat the morning of your race, how to fuel on the bike and run, and what to eat afterward to recover properly.', 'Nutrition can make or break a triathlon just as much as fitness can. Arrive underfuelled and you''ll fade in the final stages no matter how well you trained. Get it wrong in a different way — too much, too soon, or something your stomach has never handled under race effort — and you can end up dealing with cramps or nausea instead of racing. The goal of race-day nutrition is simple: give your body steady, reliable fuel without ever asking your stomach to do something it hasn''t already practised.

Before the race: the morning of

Eat a breakfast you have already tested in training, ideally one that''s similar to what you''ve eaten before your longer sessions. This is not the morning to try something new, however healthy it sounds. Carbohydrate-focused meals — oats, toast, a banana, rice — are digested more easily under pre-race nerves than heavy, high-fat or high-fibre meals.

Time your breakfast roughly 2 to 3 hours before your start, where possible. This gives your body enough time to digest properly, so you''re not racing on a full stomach, but also isn''t so early that you''re running on empty by the time the gun goes.

Don''t skip carbohydrates the night before either. A pasta, rice or potato-based dinner the evening before a race helps top up your muscle glycogen stores — the fuel your muscles draw on first during exercise. This isn''t the time for a low-carb "healthy" meal; your muscles need accessible fuel on board.

Sip fluids steadily in the hours before the start, rather than drinking a large amount all at once. A small amount of electrolytes in your pre-race drink can help, especially in hot conditions or if you tend to sweat heavily.

During the swim

You won''t be eating or drinking during the swim leg of a sprint or Olympic distance race, so there''s nothing to plan here beyond making sure your pre-race fuelling is already in place before you enter the water.

During the bike leg

The bike is where most of your race-day fuelling happens, simply because it''s the easiest discipline in which to eat and drink while still moving efficiently.

Start fuelling early. Begin eating and drinking in the first 15 to 20 minutes of the bike leg, rather than waiting until you feel hungry or thirsty. By the time you feel depleted, you''re already behind, and it''s difficult to fully catch up during the race itself.

Aim for a steady rhythm rather than large, infrequent amounts. A commonly used guide is roughly 30 to 60 grams of carbohydrate per hour for shorter races, rising toward 60 to 90 grams per hour for longer efforts, spread across gels, sports drink, or easily digestible solid food like energy bars or chews. If you''re unsure where you sit in that range, start conservatively and adjust based on how your stomach handles it in training.

Practise fuelling one-handed while holding a straight line. Reaching for a bottle or a gel while maintaining your position on the road is a genuine skill. The time to learn it is in training, not for the first time in a race with other riders close by.

Drink to thirst, adjusted for conditions. Rigid, clock-based drinking regardless of heat or effort can be just as unhelpful as drinking too little. Let thirst guide the base amount, and drink more in hot or humid conditions.

During the run

By the run leg, your stomach has already been working hard to process everything from the bike, so simplicity is the priority.

Rely on what you''ve already tested. If your race includes aid stations, know in advance what they''re offering — water, sports drink, cola, gels — and have already practised with the same or similar products in training.

Smaller, more frequent amounts work better than large ones. Taking a small amount of fluid or fuel at each aid station is usually easier on the stomach than trying to catch up with a large volume at once.

Sodium matters as much as fluid in hot races. Heavy sweating strips sodium as well as water from your body. Plain water alone, especially in warm conditions, can leave you feeling worse rather than better — this is one of the reasons sports drinks and electrolyte tablets exist.

After the race: recovery nutrition

The 30 to 60 minutes after you finish is when your body is most ready to absorb protein and carbohydrate for repair, so try not to skip this window even if you don''t feel hungry immediately after crossing the line.

A combination of carbohydrate and protein — a recovery shake, a sandwich, chocolate milk, or a simple meal if you can manage one — helps replenish glycogen stores and begin muscle repair. There''s no need for anything elaborate or expensive here; the basic combination of carbs and protein matters far more than the specific source.

Rehydrate steadily rather than all at once. You''ve likely finished the race in some degree of fluid deficit, particularly in warm conditions, so continue drinking water and electrolytes over the following hours rather than trying to replace everything in the first ten minutes.

The golden rule: never experiment on race day

Every piece of advice above comes back to the same principle. Race day is the time to execute a plan you''ve already rehearsed, not the time to discover how your stomach reacts to a new gel, a new sports drink, or a new breakfast. Use your long training sessions, especially the ones that mimic race intensity, to find out exactly what works for you — then simply repeat it on the day that matters.', true);
