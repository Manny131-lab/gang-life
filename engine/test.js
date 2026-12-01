// Headless engine tests: run with `node engine/test.js`. Exits non-zero on any failure.
const E = require('./dist/gang-life-engine.js');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };

const t0 = Date.now();
let s = E.streetStart({ seed: 1234 });
ok(s.age === 18, `street start reaches 18 (age ${s.age}, ${Date.now() - t0} ms)`);
ok(s.gang.org === 'bellmont', `street start is in the Bellmont crew (org ${s.gang.org})`);
const g = E.guns(s);
ok(g.guns.length >= 1 && g.carrying, `has a gun and is carrying it (${g.guns.map((x) => x.name).join(', ')})`);
ok(!E.pendingDecision(s), 'no decision left waiting at the start');

// weeks move through the engine's own tick
const c0 = E.calendar(s);
let r = E.advanceWeek(s);
ok(r.ok, `advance a week (${r.error ? r.error.message : 'ok'})`);
s = r.state;
const c1 = E.calendar(s);
ok(c1.year * 52 + c1.week === c0.year * 52 + c0.week + 1, `calendar moved one week (${c0.week} -> ${c1.week})`);

// screens and actions are the game's own
const act = E.screen(s, 'activities');
ok(act && act.items.some((i) => i.label === 'Exercise'), 'activities screen has Exercise');
const ex = act.items.find((i) => i.label === 'Exercise');
r = E.runItem(s, 'activities', undefined, ex.index);
ok(r.ok && r.state.journal.length > s.journal.length, `Exercise ran and wrote the journal: "${(r.text || '').slice(0, 60)}"`);
s = r.state;

// a killing on a rival block goes through the justice system
const rook = E.crewMembers(s, 'rook').filter((p) => (p.rank || 0) < 4).slice(0, 2);
const casesBefore = s.cases.length;
r = E.street.shooting(s, { spot: 'Rook Street block', district: 'rook', org: 'rook', killed: rook.map((p) => ({ person: p.id, name: p.name })).concat([{ person: null, name: 'Rook Street affiliate' }]), witnesses: 2 });
ok(r.ok, 'shooting recorded');
s = r.state;
ok(s.cases.length === casesBefore + 1 && /Murder/.test(s.cases[s.cases.length - 1].allegation), `a murder case was opened (${s.cases[s.cases.length - 1].allegation})`);
ok(rook.every((p) => s.people[p.id].status === 'dead'), `named victims are dead in the engine (${rook.map((p) => p.name).join(', ')})`);
ok(s.heat > 0 && s.rep.notoriety > 0, `heat ${s.heat}, notoriety ${s.rep.notoriety}`);

r = E.street.blockTaken(s, { org: 'rook', district: 'rook', spot: 'Rook Street block' });
ok(r.ok && (r.state.districts.rook.influence.bellmont || 0) > (s.districts.rook.influence.bellmont || 0), `Bellmont gained influence in Rook Heights (${r.state.districts.rook.influence.bellmont})`);
s = r.state;
const cash0 = s.cash;
r = E.street.jobPaid(s, { org: 'rook', kills: 3 });
ok(r.ok && r.state.cash === cash0 + 600 + 3 * 350, `job paid through the engine (${r.state.cash - cash0})`);
s = r.state;

// police take the gun and charge possession
r = E.street.busted(s, { stars: 2 });
ok(r.ok && !E.guns(r.state).carrying && r.state.cases.some((c) => c.allegation === 'Criminal possession of a weapon'), 'busted: gun seized and a possession case opened');
s = r.state;

// the engine can still run weeks after all of that, answering whatever it asks
let weeks = 0, asked = [];
for (let i = 0; i < 12; i++) {
  let d;
  while ((d = E.pendingDecision(s))) { asked.push(d.title); const pick = d.choices.find((c) => !c.disabled) || d.choices[0]; s = E.choose(s, pick ? pick.index : 0).state; }
  r = E.advanceWeek(s); if (!r.ok) { console.log('  week blocked:', r.error.message); continue; }
  s = r.state; weeks++;
}
ok(weeks >= 10, `ran ${weeks} more weeks; the engine asked: ${[...new Set(asked)].slice(0, 5).join(' | ') || 'nothing'}`);

// saves round-trip
const text = E.save(s);
const back = E.load(text);
ok(back.age === s.age && back.cases.length === s.cases.length && back.gang.org === s.gang.org, `save and load round-trip (${(text.length / 1024).toFixed(0)} KB)`);

// the text-only host Unreal uses: same engine, JSON in and out
require('./host.js');
const H = globalThis.GangLifeHost;
const call = (m, a) => JSON.parse(H.call(m, a === undefined ? '' : JSON.stringify(a)));
ok(call('hud').error && call('hud').error.code === 'no_life', 'host refuses before a life exists');
ok(call('load', { save: text }).ok, 'host loads a save');
const hud = call('hud');
ok(hud.name === s.name && hud.age === s.age && hud.org === (s.gang.org || null) && typeof hud.cash === 'number', `host HUD reads the engine (${hud.name}, ${hud.age}, ${hud.orgName})`);
const wk = call('advanceWeek');
ok(wk.ok || (wk.error && wk.error.code === 'not_allowed'), `host advances a week (${wk.ok ? 'ok' : wk.error.message})`);
const ev = call('street', { event: 'fight', data: { org: 'rook', spot: 'Rook Street block', knocked: 1 } });
ok(ev.ok && /Rook Street/.test(ev.text), `host passes street events to the engine: "${(ev.text || '').slice(0, 60)}"`);
ok(call('nope').error.code === 'invalid', 'host rejects unknown methods');
ok(call('crewMembers', { org: 'bellmont' }).people.length > 0, 'host lists the real Bellmont crew');

console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
process.exit(fails ? 1 : 0);
