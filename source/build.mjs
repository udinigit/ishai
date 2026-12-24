import fs from 'fs';
import { loadWorld, withWorld, loadCity } from './world.mjs';
import { growKit } from './growcore.mjs';
import { checkPlan, ABROAD } from './plancheck.mjs';
const withKit = (src, name) => { const m = '/*__GROW_KIT__*/null'; if (src.split(m).length !== 2) throw new Error(name + ' needs ' + m + ' exactly once'); return src.replace(m, () => growKit.toString()); };   // the grown places' kit (docs/GROWTH_PLAN.md step 4), same code in the worker and the page
const WORLD = loadWorld('..');
loadCity('..');   // story/city.json: the city from above (docs/GROWTH_PLAN.md), checked against the map   // story/world.json: the map, checked (throws on a broken map)
const BUILD = Date.now().toString(36); // lets open pages notice a new deploy
// the shared voices (voices.js) go into every page that speaks, where it has the /*__VOICES_JS__*/ marker
const VOICES_JS = fs.readFileSync('public/voices.js','utf8');
const withVoices = (h, name) => { if (!h.includes('/*__VOICES_JS__*/')) throw new Error(name + ' has no /*__VOICES_JS__*/ marker'); return h.replace('/*__VOICES_JS__*/', () => VOICES_JS); };
// the shared top bar of the director's pages (dirbar.js), at each one's /*__DIR_BAR__*/ marker (docs/DIRECTOR_UI_PLAN.md)
const DIR_BAR = fs.readFileSync('public/dirbar.js','utf8');
const withBar = (h, name) => { if (h.split('/*__DIR_BAR__*/').length !== 2) throw new Error(name + ' needs /*__DIR_BAR__*/ exactly once'); return h.replace('/*__DIR_BAR__*/', () => DIR_BAR); };
const html = withKit(withWorld(withVoices(fs.readFileSync('public/index.html','utf8').replace('__BUILD__', BUILD), 'index.html'), 'index.html', WORLD, 'page'), 'index.html');
const tpl = withKit(withWorld(fs.readFileSync('src/worker.template.js','utf8'), 'worker.template.js', WORLD, 'worker'), 'worker.template.js');

const dir = withBar(withVoices(fs.readFileSync('public/director.html','utf8'), 'director.html'), 'director.html');
const sandbox = withBar(fs.readFileSync('public/sandbox.html','utf8'), 'sandbox.html');
const builder = withBar(fs.readFileSync('public/builder.html','utf8'), 'builder.html');
const intro = withVoices(fs.readFileSync('public/intro.html','utf8'), 'intro.html');
const events = withBar(fs.readFileSync('public/events.html','utf8'), 'events.html');
// the director's map (/map): story/world.json as it is in this build
const mapPage = (() => { const src = fs.readFileSync('public/map.html','utf8'), m = '/*__WORLD_JSON__*/{}'; if (src.split(m).length !== 2) throw new Error('map.html needs ' + m + ' exactly once'); const mc = '/*__CITY_JSON__*/{}'; if (src.split(mc).length !== 2) throw new Error('map.html needs ' + mc + ' exactly once'); return withBar(src.replace(m, () => fs.readFileSync('../story/world.json','utf8').trim()).replace(mc, () => fs.readFileSync('../story/city.json','utf8').trim()), 'map.html'); })();
const sw = fs.readFileSync('public/sw.js','utf8');
// favicons and the link-preview picture (WhatsApp etc.), served by the worker from memory
const ICON_TYPES = { '.ico':'image/x-icon', '.svg':'image/svg+xml', '.png':'image/png' };
const icons = Object.fromEntries(fs.readdirSync('public/icons').map(f => [ '/' + f, { type: ICON_TYPES[f.slice(f.lastIndexOf('.'))], b64: fs.readFileSync('public/icons/' + f).toString('base64') } ]));
const plan = fs.existsSync('../story/plan.json') ? fs.readFileSync('../story/plan.json','utf8') : '{}';
// fail the build early if the plan is not valid JSON or describes something that can't happen
{ const r = checkPlan(JSON.parse(plan), JSON.parse(fs.readFileSync('../story/world.json','utf8')), JSON.parse(fs.readFileSync('../story/places.json','utf8')).places, fs.readFileSync('src/worker.template.js','utf8'));
  r.warnings.forEach(w => console.log('plan warning: ' + w));
  if (r.errors.length) throw new Error('the plan needs fixing:\n  ' + r.errors.join('\n  ')); }
const course = fs.readFileSync('../story/course.json','utf8');
const places = JSON.stringify(JSON.parse(fs.readFileSync('../story/places.json','utf8')));
// the nameless locals for small talk (story/locals.json), for the worker and the page
const locals = JSON.stringify(JSON.parse(fs.readFileSync('../story/locals.json','utf8')));
{ const L = JSON.parse(locals).locals || {}, P = JSON.parse(fs.readFileSync('../story/world.json','utf8')).places;   // every local is found at real story places
  for (const [id, l] of Object.entries(L)){ if (!/^local-[a-z]+$/.test(id)) throw new Error('locals: ' + id + ' must be local-<word>'); for (const at of l.at || []) if (!P[at] || P[at].kind !== 'story') throw new Error('locals: ' + id + ' at ' + at + ': not a story place'); } }
const withLocals = (src, name) => { if (src.split('/*__LOCALS__*/{}').length !== 2) throw new Error(name + ' needs /*__LOCALS__*/{} exactly once'); return src.replace('/*__LOCALS__*/{}', () => locals); };
JSON.parse(course);
fs.writeFileSync('../src/index.js', withLocals(tpl, 'worker.template.js').replace('/*__ABROAD__*/null', () => String(ABROAD)).replace('__BUILD__', BUILD).replace('__HTML__', () => JSON.stringify(withLocals(html, 'index.html'))).replace('__DIRECTOR_HTML__', () => JSON.stringify(dir)).replace('__SANDBOX_HTML__', () => JSON.stringify(sandbox)).replace('__BUILDER_HTML__', () => JSON.stringify(builder)).replace('__INTRO_HTML__', () => JSON.stringify(intro)).replace('__EVENTS_HTML__', () => JSON.stringify(events)).replace('__MAP_HTML__', () => JSON.stringify(mapPage)).replace('__SW_JS__', () => JSON.stringify(sw)).replace('__ICONS__', () => JSON.stringify(icons)).replace('__PLAN__', () => plan).replace('__COURSE__', () => course).replace('__FILMS__', () => fs.readFileSync('../story/films.json','utf8')).replace('__PLACES__', () => places).replace('__AUDITION__', () => JSON.stringify(JSON.parse(fs.readFileSync('../story/audition.json','utf8')))).replace('__AUDITION_HTML__', () => JSON.stringify(fs.readFileSync('public/audition.html','utf8'))).replace('__KITCHEN__', () => JSON.stringify(JSON.parse(fs.readFileSync('../story/kitchen.json','utf8')))));
console.log('built', fs.statSync('../src/index.js').size, 'bytes');
