# A life of its own: the show grows without the director's approval

Draft 2026-12-22. **Status: plan only, nothing built.** Builds on `docs/GROWTH_PLAN.md` (growth and approvals), `docs/CAST_PLAN.md` (cards, the review) and `docs/AUDITION_PLAN.md`.

## Decided (2026-12-22)
- The free AI tools, and now and then Claude, create content with a free hand: characters, places, story lines, items, animations. No director approval.
- Claude still guards the limits of Cloudflare, the AI tools and money.
- Dramatic turns are allowed (aliens arrive, a character is killed), planned ahead, with art prepared and checked first.
- **Deaths:** anyone except **Ishai** and **Falafel**. This replaces "nobody dies".
- **Showrunner:** a Claude run **twice a week**.
- **Auditions:** Claude gives the final green light.

## Who does what
| Who | When | Does |
|---|---|---|
| Free AI (Gemini, Workers AI) | all day | moments, hosts, townspeople and grown places (as today) |
| Daily planner (Claude) | 05:12 | the day's beats, from the showrunner's season |
| **Showrunner (Claude, new)** | Sunday and Wednesday | seasons and big events 3-4 weeks ahead, new art and animations, limits, reviews |
| Health check (Claude) | as today | spots trouble and applies quick fixes |

The showrunner replaces the weekly cast review: it does that job, and the Audition green lights, in the same runs.

## The showrunner's run
1. **Read** the live log, health, what grew, waiting Auditions and viewer bug reports.
2. **Check capacity** (below). Over a line → no new content of that kind, fix that first.
3. **Plan** in `story/season.md`: keep 3-4 weeks ahead. Each big event has a build-up (hints), the day, and the aftermath.
4. **Make** the art and animations for anything airing in the next two weeks.
5. **Test** (below). What passes is pushed; what fails is not, and the story that needs it moves later.
6. **Report** in a few lines: what was added, what is coming (spoilers marked), capacity. No answer needed.

## Big events
- At most **one huge event per season** (an alien arrival, a death) and one medium turn a month.
- Art is live **at least 7 days before** it airs. A beat that needs missing art waits, as today.
- A death: only after several weeks on screen, with a goodbye arc and mourning after. The character's memories stay; they leave the cast, the map's whereabouts, polls, surveys and the hosts' lists. Code must handle this before the first death (`CAST_AUTO_HOLD`, the cast review rules, `season.md` rules, `CLAUDE.md`).
- Fantasy stays grounded: people react like real people, and Ishai still never learns he is filmed.
- Still out: real brands, real people, gore, sexual content, anything hateful.

## Capacity limits (starting numbers, the showrunner may tighten them)
| What | Limit |
|---|---|
| Townspeople | 4 a day (as today), 60 live in total |
| New story places | 1 a day (as today), 3 a week, 40 grown in total, within each district's `room` |
| Cast | `MAX_CAST` as today; a new regular needs a free slot |
| Viewer characters | 6 on the show (as today) |
| Open story lines | 6 |
| Workers AI | under 70% of about 10k neurons a day |
| KV writes | under 70% of 1k a day |
| Worker | build size and startup time checked on every push (the free plan allows 1 s startup, 10 ms CPU per request) |
| Money | free tiers only; no paid plan or paid API |

## Testing before anything ships
- `node build.mjs` passes; the worker loads.
- New art: screenshots in the sandbox at day, night and in rain, with a companion, in a dream and in a replay, checked against `docs/SCENE_GUIDELINES.md`.
- Animations: frames across the whole movement.
- No console errors on the show page, sandbox and director page.
- `?preview` plays the planned scenes through.
- New worker code goes to a branch preview first (its own KV and D1), then to `main`.
- After a push, check `/api/health`. If it is broken, revert that commit and report.

Tests lower the risk of glitches; they do not remove it. Viewer bug reports go to the next run.

## Director's controls (optional, nothing waits for them)
- Growth settings stay (`auto` by default), with pause and take away.
- A pause switch for the showrunner.
- Any run's push can be reverted on request.

## Build order
1. Allow deaths: rules, review prompt, and the engine handling a character who is gone.
2. Capacity numbers in `/api/health` and the total caps in code.
3. A repeatable screenshot test script for the checks above.
4. Audition green light by Claude (route and token for the showrunner).
5. The showrunner scheduled task (replacing the cast review), and the daily planner told to follow its season.
6. A first season written ahead, with one new animation, as a trial.

Each step: test as above, build, bump `VERSION`, update `CLAUDE.md`, push.
