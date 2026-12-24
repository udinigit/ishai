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
- "change" on a planned moment (CLAUDE.md, "Belongings and looks"). The code refuses anything that skips the real steps:
  - buy: `{"kind":"buy","item":"teddy","color":"brown"}` in `store` or `mall`, with someone serving (`with` "local-clerk") and at least 2 lines; or at home on a moment with `delivery: true`.
  - new clothes: `{"kind":"wear","top":"hoodie","shirt":"orange"}` (or "hat") in `store` / `mall`, same rule. He carries the bag home and wears them after he has slept.
  - haircut or dye: `{"kind":"wear","hair":"curly"}` / `"hairColor"` ONLY on a moment in `barber` with action `haircut`, `with` "nissim". It shows while he sits in the chair.
  - move / toss: at home.
  - others: `{"kind":"look","who":"noa","hairColor":"pink"}`; it appears only after enough real time off screen (3 daytime hours; longer hair takes months).
- A new place: top-level `"build": [{"id":"b-<date>","type":"karaoke bar","near":"<place or district>","why":"..."}]` in plan.json. It goes up with scaffolding and opens 14 days later: nobody goes in before, and it may be talked about as opening on that date.
