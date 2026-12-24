// The plan's reality check: story/plan.json must describe things that could happen.
// The build runs it and stops on an error, so the night run can't publish one. Alone: cd source && node plancheck.mjs
import fs from 'fs';

// narration that puts Ishai somewhere the show doesn't have. Talking about Italy is fine; being there is not.
// (the build also writes this into the worker, for the live writer)
export const ABROAD = /\bIshai\b[^.!?"]{0,50}\b(go(es)?|fl(y|ies)|travels?|drives?|walks?|heads?|arrives?|lands?|is|eats?|sits?|stands?|strolls?)\b[^.!?",]{0,30}\b(to|in|at|through)\s+(Italy|Rome|France|Paris|England|London|Germany|Berlin|Spain|Greece|Athens|Cyprus|Japan|Tokyo|China|India|Thailand|Egypt|Jordan|America|the United States|New York|Europe|abroad|Jerusalem|Haifa|Eilat|the moon)\b(?!\s+(Street|St\.?|Caf|restaurant|place|shop))/i;

const hourOf = iso => +iso.slice(11, 13) + +iso.slice(14, 16) / 60;          // plan times carry Israel's offset, so the string is local time
const dayOf = iso => new Date(iso.slice(0, 10) + 'T12:00:00Z').getUTCDay();
const openAt = (rule, iso, plusMin) => {
  if (!rule || !rule.open) return true;
  const h = hourOf(iso) + plusMin / 60, d = dayOf(iso), type = x => x === 6 ? 'sat' : x === 5 ? 'fri' : 'week';
  const inRange = (r, t) => !!r && t >= r[0] && t < r[1];
  return inRange(rule.open[type(d)], h) || inRange(rule.open[type((d + 6) % 7)], h + 24);
};

export function checkPlan(plan, world, rules, castSrc) {
  const errors = [], warnings = [], P = world.places;
  const cast = new Set([...castSrc.matchAll(/\bid:\s*"([a-z0-9_-]+)"/g)].map(m => m[1]));
  const phoneOnly = new Set([...castSrc.matchAll(/\bid:\s*"([a-z0-9_-]+)"[^\n]*?phoneOnly:\s*true/g)].map(m => m[1]));
  const grown = id => /^g[a-z0-9]{4,}$/.test(id);
  const place = (id, at) => { if (!id || P[id]) return true;
    if (grown(id)) { warnings.push(`${at}: "${id}" looks like a grown place; check /api/world has it`); return true; }
    errors.push(`${at}: "${id}" is not a place on the map. Move the scene to a real place or drop it.`); return false; };
  const abroad = (txt, at) => { const m = String(txt || '').match(ABROAD); if (m) errors.push(`${at}: "${m[0]}" puts him somewhere he can't be. He may talk or read about it, not go there.`); };
  const beats = (plan.beats || []).slice().sort((a, b) => String(a.startAt).localeCompare(String(b.startAt)));
  let prevEnd = null, prevId = '';
  for (const b of beats) {
    const at = `beat ${b.id || '?'}`;
    if (!b.id || isNaN(Date.parse(b.startAt))) { errors.push(`${at}: needs an id and a startAt time`); continue; }
    const h = hourOf(b.startAt), first = dayOf(b.startAt) === 5 ? 11 : 10;
    if (h < first) warnings.push(`${at}: starts before ${first}:00, while he sleeps; keep only if it is meant to wake him`);
    if (prevEnd && Date.parse(b.startAt) < prevEnd) warnings.push(`${at}: starts before ${prevId} has ended`);
    prevEnd = Date.parse(b.deadlineAt || b.startAt); prevId = b.id;
    place(b.location, at);
    for (const k of ['goal', 'forceText', 'teaser']) abroad(b[k], `${at} ${k}`);
    const moments = b.script || (b.preview && b.preview.moments) || [];
    moments.forEach((m, i) => {
      const w = `${at}, moment ${i + 1}`, loc = m.location || b.location;
      abroad(m.text, w);
      if (!place(loc, w) || !P[loc]) return;
      const acts = P[loc].actions || (P[loc].of && P[P[loc].of].actions) || [];
      if (loc === 'offscreen' ? m.action !== 'away' : m.action && !acts.includes(m.action)) errors.push(`${w}: nobody can be "${m.action}" at ${loc} (only ${acts.join(', ')})`);
      const when = b.sceneAt || b.startAt;
      if (!['improv', 'lecture', 'gallery', 'concert', 'poker', 'film'].includes(m.action) && !openAt(rules[loc], when, i * 6)) errors.push(`${w}: ${loc} is closed then`);
      const who = m.with && String(m.with).toLowerCase();
      if (who && !cast.has(who) && !who.startsWith('local-')) warnings.push(`${w}: "${who}" is not in the starting cast; check they are on the show`);
      if (who && phoneOnly.has(who) && m.action !== 'phoning') errors.push(`${w}: ${who} is only ever on the phone`);
      const c = m.change;
      if (c) {
        const served = !!who && (m.lines || []).length >= 2, shop = ['store', 'mall'].includes(loc) && served, home = loc === 'apartment', chair = loc === 'barber' && m.action === 'haircut';
        const ok = c.kind === 'buy' ? shop || (home && m.delivery) : c.kind === 'move' || c.kind === 'toss' ? home : c.kind === 'wear' ? shop || chair : c.kind === 'look' ? !!c.who : false;
        if (!ok) errors.push(`${w}: the "${c.kind}" change can't happen like this (docs/PLANNER_ART.md "Ready to use"), so the show would ignore it`);
      }
    });
  }
  return { errors, warnings };
}

if (process.argv[1] && process.argv[1].endsWith('plancheck.mjs')) {
  const j = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const r = checkPlan(j('../story/plan.json'), j('../story/world.json'), j('../story/places.json').places, fs.readFileSync('src/worker.template.js', 'utf8'));
  r.warnings.forEach(w => console.log('warning: ' + w)); r.errors.forEach(e => console.log('ERROR: ' + e));
  console.log(`plan check: ${r.errors.length} errors, ${r.warnings.length} warnings`); process.exit(r.errors.length ? 1 : 0);
}
