# New art ordered by the night run

The night run (Claude, docs/NIGHT.md) may want something the show can't draw yet, e.g. Ishai has his flat painted.
It builds it itself, in the same run, before the plan that uses it is published. No approval needed.

## The order of work
1. Decide what the story needs. Use what exists first (CLAUDE.md; "change" for belongings and looks).
2. Build it: the art or animation, and the worker side that lets a planned moment trigger it
   (a field on the moment, checked in validate(), like "change"). Make it general, so it can happen again
   with other values (any wall colour, not one).
3. Anything that stays changed (walls, furniture, a person's look) is saved in the state, shown to every viewer
   (publicState, tapeSnap), and TOLD TO THE STORY WRITER in the prompt (as stuffNote() does), for a few days as
   news ("freshly painted green; a visitor may notice once") and after that as a plain fact. Without this nobody remembers it.
4. Write how to use it in "Ready to use" below (one or two lines: the field and its values).
5. Test as in docs/SHOWRUNNER.md step 5 (build, scripts/screens.py, sandbox screenshots, a sandbox control).
6. Push, wait a minute, check /api/health. Broken: git revert, push.

## Mentioning it
- Only after step 6 passed. If it can't be built or tested, leave the whole idea out of the plan and arcs:
  nobody mentions it. Try another night (NIGHT.md step 5).
- Art pushed at night may be used the same day. A big event still has its art live 7 days ahead (SHOWRUNNER.md).

## Limits
- At most one new thing a night.
- Free tiers only, no new AI calls per moment, one KV write at most per event. SCENE_GUIDELINES.md applies.
- Nobody dies. Never touch secrets, bindings, sign-in or anything paid.

## Ready to use
- v297: "change" on a moment: buy, move, toss, wear, look (see CLAUDE.md, "Belongings and looks").
