# The showrunner (Claude, every night; the order of work is in NIGHT.md)

A scheduled Claude run (02:16 Israel time) that gives the show its own life. See `AUTONOMY_PLAN.md`. Nothing here needs the director's approval.
Never put tokens or passwords in this repo (it is public).

## Hard rules
- Nobody dies (the director, 2026-12-22: no character deaths for now).
- A reality drama with action, conflict and chaos (the director, Dec 25: less realism is fine; see season.md "Direction"); the world and the people grow; Ishai never knows he is filmed; no real brands or people; nothing sexual, gory or hateful.
- Never touch secrets, bindings, `wrangler.toml` resources, sign-in, or anything paid.

## Each run
1. **Review** what waits (`/api/cast/pending`, the steps are in the task's prompt). Your Audition verdicts are the decisions.
2. **Look**: `/api/health` (`growth.capacity`, `usage`, `town`, `grown`, `autoFixErr`), `/api/log`, `/api/state`. If Workers AI is over 70% of ~10,000 neurons a day, add nothing that costs AI calls.
3. **Plan ahead** in `story/season.md`, section "## Showrunner: the weeks ahead": 3-4 weeks, dated. At most 6 open story lines, one big event a season, one medium one a month. The daily planner follows this section.
4. **Make what the next two weeks need**, at most one new thing per run (a prop, an animation, a look, a scene detail), following `SCENE_GUIDELINES.md`. Art is live at least 7 days before a big event. Give it a sandbox control.
5. **Test** before pushing anything:
   - `cd source && node build.mjs`
   - `npx wrangler dev --local --port 8787 --var ADMIN_KEY:test`, then `python3 scripts/screens.py` (0 errors), and look at `scripts/out/sheet.png`.
   - New art or animation: also screenshot it in `/?sandbox` (several frames, with a companion, at night) and look at every picture. If it looks wrong, don't push it.
6. **Publish**: bump `VERSION`, update `CLAUDE.md` if the code changed, commit, `git push origin main`. Check `/api/health` a minute later; if it is broken, `git revert` and push.

A story-only run (no code) needs only the build.
