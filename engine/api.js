// ═════════ Gang Life engine API ═════════
// One interface to the V0.9 engine for every front end (Unreal through Puerts, Node tests, the
// browser). State is a plain JSON object. Every change works the way the game's own buttons do:
// clone the state, run the change, journal any text, run the engine's after-action checks, and
// hand back the new state. If the engine refuses, the old state comes back with the reason.
var C = globalThis.__GLCORE;
var V9 = globalThis.GLV9;
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

function apply(st, fn) {
  var s = C.mL(st);
  s.rev = (s.rev || 0) + 1;
  var res;
  try {
    res = s.w9 ? V9.withStream(s.w9.rng, 'action', function () { return fn(s); }) : fn(s);
  } catch (e) {
    if (e && e.code) return { state: st, ok: false, error: { code: e.code, message: e.message } };
    throw e;
  }
  var text = typeof res === 'string' ? res : res && typeof res === 'object' && typeof res.text === 'string' ? res.text : null;
  if (text) C.te(s, text);
  if (res && typeof res === 'object' && res.next && C.Od[res.next.id]) s.queue.unshift({ id: res.next.id, data: res.next.data, chained: true });
  C.E4(s);
  return { state: s, ok: true, text: text };
}

function calendar(st) {
  var c = C.ae(st);
  var mo = V9.monthOfWeek(c.week);
  return { year: c.year, week: c.week, month: mo.name, age: st.age };
}

function pendingDecision(st) {
  var q = st.queue[0];
  if (!q) return null;
  var ev = C.Od[q.id];
  if (!ev) return { id: q.id, title: q.id, text: '', choices: [] };
  var text = '';
  try { text = typeof ev.text === 'function' ? ev.text(st, q.data) : ev.text || ''; } catch (e) { text = ''; }
  var title = '';
  try { title = typeof ev.title === 'function' ? ev.title(st, q.data) : ev.title || q.id; } catch (e) { title = q.id; }
  var choices = [];
  try { choices = (ev.choices(st, q.data) || []).map(function (c, i) { return { index: i, label: c.label, hint: c.hint || '', disabled: c.disabled || null }; }); } catch (e) { choices = []; }
  return { id: q.id, title: title, text: text, choices: choices, live: !!q.live };
}

function screen(st, name, arg) {
  var r = C.routes()[name];
  if (!r) return null;
  var v = r(st, arg);
  return {
    title: v.title || name,
    blocks: v.blocks || [],
    items: (v.items || []).map(function (it, i) {
      if (it.section) return { index: i, section: it.section };
      return { index: i, label: it.label, hint: it.hint || '', icon: it.icon || null, disabled: typeof it.disabled === 'string' ? it.disabled : it.disabled ? 'Not available' : null, open: it.open || null, runs: !!it.run, input: it.input ? { label: it.input.label || '', min: it.input.min, max: it.input.max } : null };
    }),
  };
}

function runItem(st, name, arg, index, value) {
  return apply(st, function (s) {
    var v = C.routes()[name](s, arg);
    var it = (v.items || [])[index];
    if (!it) throw C.ctx.err('invalid', 'That option is gone.');
    if (it.disabled) throw C.ctx.err('not_allowed', typeof it.disabled === 'string' ? it.disabled : 'Not available');
    if (it.input) return it.input.run(s, value);
    if (!it.run) throw C.ctx.err('invalid', 'That option opens another screen.');
    return it.run(s);
  });
}

// ───────── street events: what the open world reports back ─────────
var street = {
  // one shooting = one case file and one incident, exactly like the engine's own shootings
  shooting: function (st, o) {
    return apply(st, function (s) {
      var gun = C.So(s);
      var killed = (o.killed || []);
      var people = killed.filter(function (p) { return p.person && s.people[p.person] && s.people[p.person].status === 'active'; });
      var n = killed.length;
      var allegation = n ? (n > 1 ? 'Murder (multiple victims)' : 'Murder') : 'Assault with a firearm';
      var evidence = 25 + Math.floor(Math.random() * 25) + (o.witnesses || 0) * 4 + (gun && gun.kind === 'licensed' ? 10 : 0);
      var f = C.rt(s, { title: 'Shooting at ' + o.spot, allegation: allegation, sev: 3, involved: people.map(function (p) { return p.person; }), witnesses: [], evidence: evidence, district: o.district || null });
      f.gun = gun ? gun.kind : 'street';
      var names = killed.map(function (p) { return p.person && s.people[p.person] ? s.people[p.person].name : p.name || 'a man'; });
      var L = C.mr(s, { category: n ? 'homicide' : 'shooting', location: o.district || null, actors: ['amir'], victims: people.map(function (p) { return p.person; }), outcome: n ? 'Killed: ' + names.join(', ') : 'Wounded: ' + (o.wounded || []).length, injuries: [], fatalities: people.map(function (p) { return p.person; }), witnesses: [], cases: [f.id] });
      f.incidentId = L.id;
      C.Ee(s, 'shootings');
      C.k(s, { heat: 20 + Math.max(0, n - 1) * 6, notoriety: 10 + n * 2, fear: 8 + n * 2, respect: n ? 5 : 2, happy: n ? -12 : -5 });
      s.flags.guilt = (s.flags.guilt || 0) + (n ? 3 : 1);
      C.J(s, 'incident:' + L.id, { fear: 5 + n, community: n ? -8 : -4, local: 2 }, allegation + ' at ' + o.spot);
      people.forEach(function (p) { C.yl(s, p.person, 'was shot and killed at ' + o.spot, null); });
      var org = o.org && s.orgs[o.org];
      var anon = n - people.length;
      if (org && org.w9 && anon > 0) org.w9.cohort = Math.max(0, (org.w9.cohort || 0) - anon);
      C.xi(s, 'Shooting at ' + o.spot + ': ' + (n ? n + ' killed' : 'nobody killed') + '.');
      return o.text || (n ? 'I shot and killed ' + names.join(', ') + ' at ' + o.spot + '. Police will be looking into this.' : 'I fired at ' + o.spot + '. Nobody died. Police will be looking into this.');
    });
  },
  fight: function (st, o) {
    return apply(st, function (s) {
      var org = s.orgs[o.org] || { name: o.org };
      C.Ee(s, 'fights');
      C.k(s, { fear: 3 + (o.knocked || 0), notoriety: 2 + (o.knocked || 0), heat: 2 + (o.knocked || 0) });
      C.J(s, 'scrap:' + o.org + ':' + (s.rev || 0), { fear: 2, local: 1 }, 'Fight with ' + org.name + ' on their block');
      return o.text || 'I ran up on ' + org.name + ' at ' + o.spot + ' with my hands and put ' + (o.knocked || 0) + ' of them on the ground.';
    });
  },
  // a rival block emptied out: our crew gains ground in that district
  blockTaken: function (st, o) {
    return apply(st, function (s) {
      var mine = s.gang && s.gang.org, d = s.districts[o.district], org = s.orgs[o.org] || { name: o.org };
      C.Ee(s, 'territory');
      if (mine && d && d.influence) {
        d.influence[mine] = clamp((d.influence[mine] || 0) + 4, 0, 100);
        if (d.influence[o.org] != null) d.influence[o.org] = clamp(d.influence[o.org] - 4, 0, 100);
      }
      C.gn(s, org.name + ' were run off their own block at ' + o.spot + '.', o.district);
      return null;
    });
  },
  jobPaid: function (st, o) {
    return apply(st, function (s) {
      var org = s.orgs[o.org] || { name: o.org, short: o.org }, mine = s.gang.org;
      var pay = 600 + (o.kills || 0) * 350;
      C.k(s, { cash: pay, standing: 6 + (o.kills || 0), respect: 3 });
      C.J(s, 'job:' + o.org + ':' + (s.rev || 0), { standing: 5, leader: 2, local: 2 }, 'Spun ' + org.name + "'s block for " + (s.orgs[mine] ? s.orgs[mine].name : 'the crew'));
      if (o.giver && s.people[o.giver]) C.M(s, o.giver, 6, 8);
      s.gang.work = s.gang.work || {}; s.gang.work.done = (s.gang.work.done || 0) + 1;
      var g = o.giver && s.people[o.giver];
      return (g ? g.name : 'The crew') + ' heard what happened at ' + (org.short || org.name) + "'s block before I got back. $" + pay.toLocaleString('en-US') + ' for me, and people on the block look at me different.';
    });
  },
  busted: function (st, o) {
    return apply(st, function (s) {
      var stars = (o && o.stars) || 1, gun = C.So(s);
      var text = 'Harlow police caught me after a ' + stars + '-star chase and booked me at the 14th Precinct.';
      C.k(s, { heat: 4 * stars });
      s.history.arrests = (s.history.arrests || 0) + 1;
      if (gun) {
        var life = C.We(s);
        life.guns = life.guns.filter(function (g) { return g.id !== gun.id; }); life.carrying = null;
        if (C.Mi[gun.kind].possession) { C.rt(s, { title: 'Gun possession', allegation: 'Criminal possession of a weapon', sev: 2, evidence: 75, district: 'harlow' }); text += ' They found the street gun on me. That is a possession charge now.'; }
        else text += ' They took the licensed handgun as evidence.';
        C.xi(s, 'Gun seized by police.');
      }
      var fine = Math.min(s.cash || 0, 250 * stars);
      if (fine) { C.k(s, { cash: -fine }); text += ' Bail and fines cost me $' + fine.toLocaleString('en-US') + '.'; }
      return text;
    });
  },
  shot: function (st, o) {
    return apply(st, function (s) {
      C.Ee(s, 'injuries');
      C.k(s, { health: -12, happy: -6 });
      var org = o && o.org && s.orgs[o.org];
      return org ? org.name + ' shot me on their block. I woke up at Harlow General with a bandage on my side. Doctors asked questions I did not answer.' : 'I got hurt badly on the street and woke up at Harlow General.';
    });
  },
  stoleCar: function (st) { return apply(st, function (s) { C.k(s, { heat: 2 }); return null; }); },
};

// ───────── street start: the engine lives 14 → 18, then you're on the Bellmont block ─────────
var LOYAL = /bellmont|malik|dre|tay|keisha|crew|block|stand|ground|send|go see|yes|accept|join|help|back him|ride/i;
var AVOID = /leave|quit|walk away|out of the life|snitch|cooperate|tell the police|police|report|switch|rook|royals|pier|move away|turn (him|them) in/i;
function answerAll(s, guard) {
  while (s.queue.length && guard.n++ < 4000) {
    var q0 = s.queue[0], ev = C.Od[q0.id];
    if (!ev) { s.queue.shift(); continue; }
    var ch = [];
    try { ch = ev.choices(s, q0.data) || []; } catch (e) { s.queue.shift(); continue; }
    if (!ch.length) { s.queue.shift(); continue; }
    var idx = 0, best = -1e9;
    ch.forEach(function (c, i) { var sc = (c.disabled ? -99 : 0) + (LOYAL.test(c.label) ? 3 : 0) - (AVOID.test(c.label) ? 6 : 0) + (/bellmont/i.test(c.label) ? 4 : 0); if (sc > best) { best = sc; idx = i; } });
    try { C.T$(s, idx); } catch (e) { s.queue.shift(); }
  }
}
function streetStart(opts) {
  opts = opts || {};
  var best = null;
  for (var attempt = 0; attempt < (opts.attempts || 6); attempt++) {
    var s = C.Ad(opts.seed != null ? (opts.seed + attempt) >>> 0 : undefined);
    var guard = { n: 0 };
    while (s.age < 18 && guard.n++ < 4000 && s.alive) {
      answerAll(s, guard);
      if (s.age >= 18) break;
      try { C.Uc(s, V9.nowAbs(s, C.ctx)); } catch (e) { if (!s.queue.length) break; }
    }
    answerAll(s, guard);
    for (var k = 0; k < 14 && s.alive && !s.gang.org; k++) {
      var join = (C.routes().orgview(s, 'bellmont').items || []).filter(function (i) { return /join/i.test(i.label || ''); })[0];
      if (join && !join.disabled && join.run) { try { join.run(s); } catch (e) { /* the crew said no */ } }
      answerAll(s, guard);
      if (!s.gang.org) { try { C.Uc(s, V9.nowAbs(s, C.ctx)); } catch (e) { /* blocked */ } answerAll(s, guard); }
    }
    if (s.alive && s.gang.org === 'bellmont' && !s.jail) { best = s; break; }
    if (!best || (s.alive && !s.jail)) best = s;
  }
  var st = best;
  // the crew looks after its own: a street gun, recorded the way the engine records any gun
  var life = C.We(st);
  if (!life.guns.length && st.gang.org === 'bellmont') {
    var gun = { id: 'gun' + (++life.seq), kind: 'street', since: C.v(st) };
    life.guns.push(gun); life.carrying = gun.id;
    C.xi(st, 'Got a street gun from the crew.');
    C.te(st, 'Tay pressed a street gun into my hand on the stoop. "You with us now. Act like it." It is not registered to anyone. Carrying it is a crime if police stop me.');
  }
  return st;
}

return {
  version: V9.VERSION,
  newLife: function (seed) { return C.Ad(seed); },
  streetStart: streetStart,
  calendar: calendar,
  blocker: function (st) { return C.ctx.blocker(st); },
  advanceWeek: function (st) {
    return apply(st, function (s) {
      var b = C.ctx.blocker(s); if (b) throw C.ctx.err('not_allowed', b);
      if (C.ae(s).week >= 52) return C.Uc(s, V9.nowAbs(s, C.ctx));
      return V9.advanceWeek(s, C.ctx, V9.nowAbs(s, C.ctx));
    });
  },
  advanceMonth: function (st) { return apply(st, function (s) { return C.Uc(s, V9.nowAbs(s, C.ctx)); }); },
  pendingDecision: pendingDecision,
  choose: function (st, index) { return apply(st, function (s) { return C.T$(s, index); }); },
  screen: screen,
  runItem: runItem,
  guns: function (st) { var l = C.We(C.mL(st)); return { carrying: l.carrying, guns: l.guns.map(function (g) { return { id: g.id, kind: g.kind, name: C.Mi[g.kind].name, since: g.since }; }) }; },
  carry: function (st, gunId) { return apply(st, function (s) { return C.Y2(s, gunId || null); }); },
  crewMembers: function (st, org) { return Object.keys(st.people).map(function (id) { return st.people[id]; }).filter(function (p) { return p.org === org && p.status === 'active' && p.id !== 'amir'; }); },
  street: street,
  save: function (st) { return JSON.stringify(st); },
  load: function (text) { var raw = C.CN(text); return C.w9Migrate(C.IN(raw), null, null); },
  _core: C,
};
