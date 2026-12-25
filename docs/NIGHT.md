# The night run (Claude, every night at 02:16 Israel time, while Ishai sleeps)

One scheduled run does the planning, the graphics and the reviews ("Ishai showrunner"). It replaced the 05:12 daily planner
and the Sunday/Wednesday showrunner. Read CLAUDE.md, story/season.md, story/plan.json, docs/SHOWRUNNER.md and
docs/PLANNER_ART.md first. "Today" below is the day that is about to start (he wakes about 09:30, Friday about 10:30).

## Order of work
1. **Look** at what really happened: /api/log (yesterday's full lines, all goals), /api/state (cast, memories, weather,
   shabbat, holidays, wishlist), /api/health (recent moments, problems, stuck, lastError, usage, growth.capacity, stuff,
   autoFixErr). Goals that never fired did not happen: cancel them in "overrides" and pick the arc up where it really is.
2. **Plan today** (format below) and keep 3-4 weeks ahead in season.md, "Showrunner: the weeks ahead".
3. **Verify the plan and fix it**, beat by beat: the place exists and is open at that hour; the action is allowed there;
   every cast id exists and that person can be there (nobody in two places, regulars at their hours, Gadi never in person);
   travel time between beats is real; no clash with the engine's fixed nights, Shabbat or a holiday; he is awake; no
   secret is given away; nobody dies; nothing is mentioned that the show can't draw and you are not about to build;
   `cd source && node build.mjs` passes.
4. **Graphics**: if the plan (today's or the next two weeks') needs something not drawn, build it as docs/PLANNER_ART.md
   says, at most one new thing a night. Test, push, check /api/health. No need: skip.
5. **If the graphics failed**, take the idea out of the plan: rewrite the beats, moments, teasers, arcs, texture and
   season.md so nothing promises or mentions it, then run the checks of step 3 again. Note it under
   "## Waiting for art" in season.md (not read as story) to try another night. A broken push: git revert first.
6. **Publish** the plan: build, commit "Plan for <date>", push. Check /api/health and that the new build is live.

## Is it exciting? (the director, Dec 25: action, drama, some chaos, even if less realistic; see season.md "Direction")
Every day: one big turn, one chaos beat, a cliffhanger; something in the world or a person changes each week (`build`, new characters). Never a death, nothing gory, sexual or hateful.

## Is it possible? (ask of every beat before writing its moments)
1. Why today? Who wants what, and what led to it?
2. Where, and how does everyone get there? A place on the map, open, in the time it takes.
3. Could he and the others afford it, and do they have the time and energy for it?
4. What will the viewer see? If the picture and the lines can't show it, change it or drop it.
5. Does it follow from yesterday, and leave the world as it should be tomorrow?
If an answer is weak, **modify** the idea until the show can play it (the engine still enforces the map, hours and travel), but keep it big;
reject it only if the show can't draw or play it. A bigger idea that needs preparation goes into season.md weeks ahead, not into today.

`node source/plancheck.mjs` (also part of the build) stops on: a place not on the map, an action impossible there, a closed
place, narration putting him somewhere he isn't, a change the show would ignore, a phone-only person in the room. Fix
every error and look at every warning. The show itself also drops any such scene rather than moving it elsewhere.

## Changes on a clock
Things that change (looks, belongings, places) still go through the engine's steps, on a real clock. You think of each change and plan the whole chain: why, when,
where, who (go there, do it, come home). Nothing pops up or changes in view; off screen only if there was time for it.
Bigger changes take longer (works before a shop opens; a painter and a day of painting before new walls). What isn't
ready to show is not mentioned, or is announced as coming. Options and limits: PLANNER_ART.md "Ready to use". A haircut:
a beat at `barber` (Mon-Thu, Sun 09:00-19:00, Fri until 14:00), e.g. waiting, then `haircut` moments with Nissim.

## The plan (story/plan.json, replace the file)
- "version": "<today>a", "written": now (ISO with Israel offset).
- "arcs": 3-6 ongoing arcs with their stage (advance 1-2 a day from what really happened). Keep "secret", "hook",
  "previously" as in CLAUDE.md "Drama". "texture" pack for today as in season.md.
- "beats": 3-6, sequential, not overlapping, each window at least 30 minutes, from about 10:00 (Friday 11:00) to his
  bedtime (season.md). Ids prefixed with the date. ISO times with the Israel offset (+02:00 winter, +03:00 summer).
  Fields: id, startAt, deadlineAt, location, with ("Name (id)"), goal, teaser (required: max 12 words, present tense,
  never how it ends), forceText, forceAction, forceWith, forceLines (up to 2, max 15 words), forceCommentary (up to 2,
  max 20 words), unlock (tv, radio, stray, dog; only when the beat brings it).
- Every beat has "preview": {"moments": [2-4]}, PLAYED EXACTLY AS WRITTEN, one about every 6 minutes. Each moment:
  location, action, with (cast id or null), text (1-2 sentences of what we see), lines (8-12 of {who, say max 20 words}
  with someone, 0-2 alone), commentary (1-2 of zohar/oren, only what is on screen), optional delivery (only when an
  ateBite courier rings), message ({from, kind: text|email, say max 25 words}), change (PLANNER_ART.md "Ready to use").
  First moment at the beat's location, the next ones in the same or a neighbouring place. Real people, real reasons,
  each wanting something, no repeated lines, no goodbye unless the scene ends there. A bus or taxi arrival shows about
  2.5 minutes of the ride and holds the dialogue until he is there.
- "overrides": {id, startAt, deadlineAt} or {id, cancel: true}. Keep future goals listed in season.md.
- Leave about a third of the day free. Shabbat at home every Friday evening; Saturday slow until havdalah (market, store
  closed, no buses). Guests leave by about 23:00. Clothes change by themselves.
- Food at Shuk Shalom, everything else at Everything Else (both a ride); ateBite delivers 30-45 minutes after ordering.
- At least one beat with a call, text or email, and the whole cast over the week. Gadi only phones or writes.
  Regulars (use their id in "with"): michal (gym 07-11, 17-21), sivan (gym 06:30-10, 18-22), zelig (park 08-18),
  kobi (bar from 19:00; tipsy from 21:00, drunk by midnight), lior (cafe 09-17).
- The home TV's screen is never shown: name the channel in the text (Channel 9, 8bitTV, NESflicks); radio: Radio Herzl
  88.2 or Boolify. The gym has two wall screens.
- Places and their actions: story/world.json (the truth) and story/places.json (hours). Use "bus"/"taxi" only when
  something happens on board (one moment, at most two).
- Hosts: Zohar is sassy and edgy, ships Ishai with Dana; Oren is cynical and deadpan, secretly devoted to Moshe the basil.
- season.md: refresh the arc stages, add "## Day N — <weekday, date>" with a 3-5 line "Previously" (from the real log)
  and one line on today's plan; keep only the last 7 day sections.
