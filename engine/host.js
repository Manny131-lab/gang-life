// ═════════ Gang Life engine host ═════════
// Loaded after dist/gang-life-engine.js by front ends that talk to the engine through text only
// (Unreal through its embedded QuickJS). The life state stays in here; every call takes a method
// name and a JSON argument string and returns a JSON string. Nothing here decides a consequence:
// every change goes through the engine API exactly as the web game does.
(function () {
  var E = globalThis.GangLifeEngine;
  var st = null;

  function need() { if (!st) throw { code: 'no_life', message: 'No life is running.' }; }
  // engine changes come back as { state, ok, text, error }; keep the new state, return the rest
  function take(r) { if (r.ok) st = r.state; return { ok: r.ok, text: r.text || null, error: r.error || null }; }

  function hud() {
    need();
    var c = E.calendar(st);
    var g = E.guns(st);
    var gun = g.guns.filter(function (x) { return x.id === g.carrying; })[0] || null;
    var org = st.gang && st.gang.org;
    return {
      name: st.name, age: st.age, alive: st.alive, cash: st.cash, heat: st.heat,
      year: c.year, week: c.week, month: c.month,
      jail: st.jail || 0, org: org || null, rank: st.gang ? st.gang.rank : 0,
      orgName: org && st.orgs && st.orgs[org] ? st.orgs[org].name || org : null,
      carrying: gun ? gun.name : null,
      openCases: (st.cases || []).filter(function (k) { return k.status === 'investigating' || k.status === 'charged'; }).length,
      decision: !!E.pendingDecision(st),
      journal: (st.journal || []).slice(-5),
    };
  }

  function person(p) { return { id: p.id, name: p.name, rank: p.rank || 0, org: p.org, age: p.age }; }

  var M = {
    version: function () { return { version: E.version }; },
    hasLife: function () { return { life: !!st }; },
    newLife: function (a) { st = E.newLife(a && a.seed); return { ok: true }; },
    streetStart: function (a) { st = E.streetStart(a || {}); return { ok: true }; },
    hud: hud,
    calendar: function () { need(); return E.calendar(st); },
    advanceWeek: function () { need(); return take(E.advanceWeek(st)); },
    advanceMonth: function () { need(); return take(E.advanceMonth(st)); },
    blocker: function () { need(); return { blocker: E.blocker(st) || null }; },
    pendingDecision: function () { need(); return { decision: E.pendingDecision(st) }; },
    choose: function (a) { need(); return take(E.choose(st, a.index)); },
    screen: function (a) { need(); return { screen: E.screen(st, a.name, a.arg) }; },
    runItem: function (a) { need(); return take(E.runItem(st, a.name, a.arg, a.index, a.value)); },
    guns: function () { need(); return E.guns(st); },
    carry: function (a) { need(); return take(E.carry(st, a && a.gunId)); },
    crewMembers: function (a) { need(); return { people: E.crewMembers(st, a.org).map(person) }; },
    street: function (a) {
      need();
      var f = E.street[a.event];
      if (!f) throw { code: 'invalid', message: 'Unknown street event: ' + a.event };
      return take(f(st, a.data || {}));
    },
    save: function () { need(); return { save: E.save(st) }; },
    load: function (a) { st = E.load(a.save); return { ok: true }; },
  };

  globalThis.GangLifeHost = {
    call: function (method, argsJson) {
      try {
        var f = M[method];
        if (!f) return JSON.stringify({ ok: false, error: { code: 'invalid', message: 'Unknown method: ' + method } });
        return JSON.stringify(f(argsJson ? JSON.parse(argsJson) : {}));
      } catch (e) {
        var code = e && e.code ? e.code : 'exception';
        var msg = e && e.message ? e.message : String(e);
        if (e && e.stack && code === 'exception') msg += '\n' + e.stack;
        return JSON.stringify({ ok: false, error: { code: code, message: msg } });
      }
    },
  };
})();
