/* ═════════ GANG LIFE WORLD · first person ═════════
   The V0.9 engine runs underneath and owns every consequence. This layer is the street:
   - first-person movement, looking and shooting, with the engine's own guns (st.life.guns / carrying)
   - rival crews are the engine's real members on their home blocks; your crew holds your block
   - a killing goes through the engine's justice code (case file, incident, death, heat, reputation)
   - spin-block jobs come from your crew's general; pay, standing and turf are paid through the engine
   - a street start lets the engine live your life from 14 to 18 and puts you on the block, in the crew
   Simulation runs on a flat plane in "street pixels" (10 px = 1 metre); Three.js draws it. */
(() => {
  'use strict';
  const T = window.THREE;
  const DATA = window.GLW_DATA;
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const angDiff = (a, b) => ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  const money = (n) => '$' + Math.round(n || 0).toLocaleString('en-US');
  const pickA = (a) => a[Math.floor(Math.random() * a.length)];
  const M = 0.1;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ───────── city layout ───────── */
  const S = 18, CELL = 360, ROAD = 72, WALK = 14;
  const W = DATA.w * S, H = DATA.h * S;
  const NX = Math.ceil(W / CELL), NY = Math.ceil(H / CELL);
  const districts = DATA.districts.map((d) => ({ ...d, poly: d.shape.map(([x, y]) => [x * S, y * S]) }));
  const byId = Object.fromEntries(districts.map((d) => [d.id, d]));
  function inPoly(x, y, p) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function districtAt(x, y) { for (const d of districts) if (inPoly(x, y, d.poly)) return d; return null; }
  const park = { cx: DATA.park.cx * S, cy: DATA.park.cy * S, rx: DATA.park.rx * S * 1.6, ry: DATA.park.ry * S * 1.6 };
  const inPark = (x, y) => ((x - park.cx) / park.rx) ** 2 + ((y - park.cy) / park.ry) ** 2 <= 1;
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)), ((s ^= s >>> 16) >>> 0) / 4294967296);
  }
  const STYLE = {
    northgate: { kind: 'rows', walls: ['#9b5b47', '#8a4f3f', '#a8705a', '#7d5446'], lot: '#b8b2a4', h: [8, 12] },
    ashford: { kind: 'rows', walls: ['#8c4a36', '#7a4232', '#9c5a40', '#6e3d2f'], lot: '#b2aa98', h: [9, 14] },
    calder: { kind: 'ware', walls: ['#8b939a', '#7a838b', '#9aa1a6', '#6d767e'], lot: '#a9a49a', h: [7, 12] },
    bellmont: { kind: 'proj', walls: ['#8e6a5c', '#9a7a6a', '#7c5f53', '#a58a7b'], lot: '#aea89d', h: [26, 42] },
    linden: { kind: 'park', walls: ['#9a7c66', '#8a6e5c', '#a88b73'], lot: '#a9b893', h: [8, 12] },
    rook: { kind: 'tower', walls: ['#5f6774', '#6b7482', '#565e6a', '#77808c'], lot: '#9fa19f', h: [45, 78] },
    harlow: { kind: 'down', walls: ['#5e86a8', '#6b95b8', '#7fa3c1', '#4f7594', '#9aa7b2', '#c2b8a3'], lot: '#b6b8b9', h: [40, 110] },
    pier: { kind: 'ware', walls: ['#7b8788', '#8d7d6c', '#6b797a', '#9a8875'], lot: '#9d9a8f', h: [8, 13] },
  };
  const blocks = [], solids = [], trees = [];
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const x = i * CELL + ROAD, y = j * CELL + ROAD, w = CELL - ROAD, h = CELL - ROAD;
      if (x + w > W || y + h > H) continue;
      const d = districtAt(x + w / 2, y + h / 2);
      if (!d) continue;
      if ([[x, y], [x + w, y], [x, y + h], [x + w, y + h]].filter(([px, py]) => districtAt(px, py)).length < 3) continue;
      const r = rng(i * 7919 + j * 104729 + 17);
      const st = STYLE[d.id] || STYLE.northgate;
      const blk = { x, y, w, h, d: d.id, park: inPark(x + w / 2, y + h / 2) || (st.kind === 'park' && r() < 0.35), b: [], lot: st.lot };
      const ix = x + WALK + 6, iy = y + WALK + 6, iw = w - 2 * (WALK + 6), ih = h - 2 * (WALK + 6);
      const pick = () => st.walls[Math.floor(r() * st.walls.length)];
      const ht = (k = 1) => (st.h[0] + r() * (st.h[1] - st.h[0])) * k;
      const add = (bx, by, bw, bh, k) => blk.b.push({ x: bx, y: by, w: bw, h: bh, c: pick(), m: ht(k) });
      if (blk.park) {
        const n = 10 + Math.floor(r() * 10);
        for (let k = 0; k < n; k++) trees.push({ x: ix + r() * iw, y: iy + r() * ih, s: 0.8 + r() * 0.6 });
        if (r() < 0.5) blk.court = { x: ix + iw * 0.2, y: iy + ih * 0.3, w: iw * 0.55, h: ih * 0.38 };
      } else if (st.kind === 'rows') {
        for (const row of [0, 1]) { let px = ix; while (px < ix + iw - 30) { const bw = Math.min(30 + r() * 22, ix + iw - px); add(px, row ? iy + ih * 0.56 : iy, bw - 3, ih * 0.44, 1); px += bw; } }
      } else if (st.kind === 'ware') {
        if (r() < 0.5) { add(ix, iy, iw * 0.48, ih * (0.6 + r() * 0.35), 1); add(ix + iw * 0.54, iy, iw * 0.46, ih * (0.5 + r() * 0.45), 1); }
        else add(ix + iw * 0.05, iy + ih * 0.08, iw * 0.9, ih * (0.55 + r() * 0.3), 1);
      } else if (st.kind === 'proj') {
        add(ix, iy, iw * 0.32, ih * 0.92, 1);
        add(ix + iw * 0.45, iy + ih * 0.05, iw * 0.55, ih * 0.3, 0.8);
        if (r() < 0.6) add(ix + iw * 0.45, iy + ih * 0.6, iw * 0.55, ih * 0.34, 0.7);
        for (let k = 0; k < 3; k++) trees.push({ x: ix + iw * (0.5 + r() * 0.4), y: iy + ih * (0.4 + r() * 0.15), s: 0.8 + r() * 0.3 });
      } else if (st.kind === 'tower') {
        const n = r() < 0.5 ? 1 : 2;
        for (let k = 0; k < n; k++) { const tw = iw * (n === 1 ? 0.6 : 0.42), th = ih * (0.5 + r() * 0.35); add(ix + (n === 1 ? iw * 0.2 : k * iw * 0.56), iy + r() * (ih - th), tw, th, 1); }
      } else if (st.kind === 'down') {
        const cols = r() < 0.5 ? 2 : 3;
        for (let k = 0; k < cols; k++) { const bw = iw / cols - 8, t1 = ih * (0.3 + r() * 0.25); add(ix + k * (bw + 8), iy, bw, t1, 1); add(ix + k * (bw + 8), iy + t1 + 8, bw, ih - t1 - 8, 0.8); }
      } else { add(ix, iy, iw * 0.45, ih * 0.45, 1); add(ix + iw * 0.55, iy + ih * 0.55, iw * 0.45, ih * 0.45, 1); }
      for (const b of blk.b) solids.push(b);
      blocks.push(blk);
    }
  }
  const G = 16, GW = Math.ceil(W / G), GH = Math.ceil(H / G);
  const grid = new Uint8Array(GW * GH);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) if (!districtAt(gx * G + G / 2, gy * G + G / 2)) grid[gy * GW + gx] = 1;
  for (const b of solids)
    for (let gy = Math.floor((b.y + 2) / G); gy <= Math.floor((b.y + b.h - 2) / G); gy++)
      for (let gx = Math.floor((b.x + 2) / G); gx <= Math.floor((b.x + b.w - 2) / G); gx++) if (gx >= 0 && gy >= 0 && gx < GW && gy < GH) grid[gy * GW + gx] = 2;
  const solidAt = (x, y) => { const gx = Math.floor(x / G), gy = Math.floor(y / G); return gx < 0 || gy < 0 || gx >= GW || gy >= GH || grid[gy * GW + gx] !== 0; };
  const wallAt = (x, y) => { const gx = Math.floor(x / G), gy = Math.floor(y / G); return gx >= 0 && gy >= 0 && gx < GW && gy < GH && grid[gy * GW + gx] === 2; };
  const roadAt = (x, y) => !solidAt(x, y) && (((x % CELL) + CELL) % CELL < ROAD || ((y % CELL) + CELL) % CELL < ROAD);
  const nearestRoadNode = (x, y) => ({ x: Math.round((x - ROAD / 2) / CELL) * CELL + ROAD / 2, y: Math.round((y - ROAD / 2) / CELL) * CELL + ROAD / 2 });
  // distance (street px) along a flat line before a building blocks it
  function clearDist(x1, y1, x2, y2) {
    const d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 8);
    for (let k = 1; k <= n; k++) { const f = k / n; if (wallAt(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f)) return d * (k - 1) / n; }
    return d;
  }
  const los = (x1, y1, x2, y2) => clearDist(x1, y1, x2, y2) >= Math.hypot(x2 - x1, y2 - y1) - 4;

  /* ───────── GPS: shortest route over the street grid ───────── */
  const nodeKey = (i, j) => i + ',' + j;
  const nodeOK = (i, j) => roadAt(i * CELL + ROAD / 2, j * CELL + ROAD / 2);
  function edgeOK(i, j, di, dj) {
    if (!nodeOK(i + di, j + dj)) return false;
    for (let f = 0.25; f < 1; f += 0.25) if (!roadAt((i + di * f) * CELL + ROAD / 2, (j + dj * f) * CELL + ROAD / 2)) return false;
    return true;
  }
  function route(fx, fy, tx, ty) {
    const s = nearestRoadNode(fx, fy), t = nearestRoadNode(tx, ty);
    const si = Math.round((s.x - ROAD / 2) / CELL), sj = Math.round((s.y - ROAD / 2) / CELL), ti = Math.round((t.x - ROAD / 2) / CELL), tj = Math.round((t.y - ROAD / 2) / CELL);
    if (!nodeOK(si, sj) || !nodeOK(ti, tj)) return null;
    const open = [[si, sj]], came = new Map([[nodeKey(si, sj), null]]), g = new Map([[nodeKey(si, sj), 0]]);
    let guard = 0;
    while (open.length && guard++ < 4000) {
      open.sort((a, b) => (g.get(nodeKey(...a)) + Math.abs(a[0] - ti) + Math.abs(a[1] - tj)) - (g.get(nodeKey(...b)) + Math.abs(b[0] - ti) + Math.abs(b[1] - tj)));
      const [ci, cj] = open.shift();
      if (ci === ti && cj === tj) break;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!edgeOK(ci, cj, di, dj)) continue;
        const k = nodeKey(ci + di, cj + dj), ng = g.get(nodeKey(ci, cj)) + 1;
        if (!g.has(k) || ng < g.get(k)) { g.set(k, ng); came.set(k, [ci, cj]); open.push([ci + di, cj + dj]); }
      }
    }
    if (!came.has(nodeKey(ti, tj))) return null;
    const pts = [[tx, ty]];
    let cur = [ti, tj];
    while (cur) { pts.push([cur[0] * CELL + ROAD / 2, cur[1] * CELL + ROAD / 2]); cur = came.get(nodeKey(...cur)); }
    pts.push([fx, fy]);
    return pts.reverse();
  }

  /* ───────── places: each one surfaces real V0.9 actions ───────── */
  const ACT = (re) => ({ route: 'activities', filter: re });
  const PLACES = [
    { id: 'home', name: '1180 Bellmont Ave', sub: 'Home · the stoop', ic: '🏠', d: 'bellmont', at: [44, 214], color: '#6de39a',
      menu: [{ sec: 'Home' }, { label: 'Family and friends', hint: 'Everyone in your life', open: ['relationships'] }, { label: 'Your money and things', hint: 'Cash, savings, property, vehicles', open: ['assets'] }, { label: 'Your guns', hint: 'Carry one or leave it at home', open: ['guns'] }, { label: 'Life summary', hint: 'Your story so far', open: ['summary'] }] },
    { id: 'haddad', name: 'Haddad Market', sub: 'Corner store · Bellmont', ic: '🏪', d: 'bellmont', at: [70, 176], color: '#ffd166', menu: [{ sec: 'Mr. Haddad' }, { person: 'haddad' }, { sec: 'Work' }, { route: 'jobs', filter: /Haddad/ }] },
    { id: 'crew_bellmont', name: 'Bellmont Houses courtyard', sub: 'Bellmont Avenue Crew', ic: '🟣', d: 'bellmont', at: [36, 160], org: 'bellmont', color: '#b44bff',
      menu: [{ sec: 'The crew' }, { world: 'job' }, { label: 'Bellmont Avenue Crew', hint: 'Leadership, members, your place in it', open: ['orgview', 'bellmont'] }, { route: 'gactivities' }, { label: 'Gang career', hint: 'Organizations and your street standing', open: ['gang'] }] },
    { id: 'crew_rook', name: 'Rook Street block', sub: 'Rook Street Crew', ic: '🔴', d: 'rook', at: [300, 214], org: 'rook', color: '#ff4d5e', menu: [{ label: 'Rook Street Crew', hint: 'Who runs it and how they see you', open: ['orgview', 'rook'] }] },
    { id: 'crew_royals', name: 'Royals social club', sub: 'Ashford Royals', ic: '🟡', d: 'ashford', at: [214, 82], org: 'royals', color: '#ffc53d', menu: [{ label: 'Ashford Royals', hint: 'Who runs it and how they see you', open: ['orgview', 'royals'] }] },
    { id: 'crew_pier', name: 'Pier Nine shipyard', sub: 'Pier Nine Boys', ic: '🟢', d: 'pier', at: [260, 296], org: 'pier', color: '#2fd6c3', menu: [{ label: 'Pier Nine Boys', hint: 'Who runs it and how they see you', open: ['orgview', 'pier'] }] },
    { id: 'plug', name: 'The plug · Pier Nine docks', sub: 'Street guns, no questions', ic: '🔫', d: 'pier', at: [214, 322], color: '#ff9b6b', menu: [{ sec: 'Guns' }, { route: 'guns' }] },
    { id: 'community', name: 'Linden Community Center', sub: 'Programs, mentors, the courts', ic: '🏀', d: 'linden', at: [150, 150], color: '#8ab8ff', menu: [{ sec: 'Hang out' }, ACT(/^(Socialize|Exercise|Explore)/), { label: 'Community programs', hint: 'Mentoring, training and summer jobs', open: ['programs'] }] },
    { id: 'depot', name: 'The Depot', sub: 'Club · Calder Market', ic: '🎶', d: 'calder', at: [300, 64], color: '#ff8fd1', menu: [{ sec: 'Night out' }, ACT(/party|dating/i)] },
    { id: 'jobs', name: 'Harlow Job Center', sub: 'Work and side jobs', ic: '💼', d: 'harlow', at: [52, 318], color: '#8ab8ff', menu: [{ sec: 'Jobs' }, { route: 'jobs' }, { sec: 'Side jobs' }, { route: 'sidejobs' }] },
    { id: 'bank', name: 'First Harlow Bank', sub: 'Accounts, debts, investments', ic: '🏦', d: 'harlow', at: [96, 346], color: '#6de39a', menu: [{ label: 'Your accounts', hint: 'Checking, savings, transfers', open: ['bank'] }, { label: 'Net worth', hint: 'Everything you own and owe', open: ['networth'] }] },
    { id: 'motors', name: 'Harlow Motors', sub: 'Dealership', ic: '🚗', d: 'harlow', at: [44, 388], color: '#ffd166', menu: [{ sec: 'Dealership' }, { route: 'vehicles' }] },
    { id: 'court', name: 'Courthouse and 14th Precinct', sub: 'Harlow Center', ic: '⚖️', d: 'harlow', at: [112, 296], color: '#ff9b9b', menu: [{ label: 'Legal history', hint: 'Arrests, cases, investigations', open: ['g_legal'] }, { label: 'Criminal history', hint: 'What happened and what they know', open: ['crimes'] }, { label: 'Lay low', hint: 'Withdraw from gang activities', open: ['laylow'] }] },
    { id: 'hospital', name: 'Harlow General Hospital', sub: 'Emergency · open all night', ic: '🏥', d: 'harlow', at: [30, 286], color: '#ff9b9b', menu: [{ label: 'How you’re doing', hint: 'Health, happiness and the rest', open: ['summary'] }] },
  ];
  for (const p of PLACES) {
    const tx = p.at[0] * S, ty = p.at[1] * S;
    let best = null, bd = 1e18;
    for (const b of blocks) {
      const cands = [[b.x + b.w / 2, b.y + 7, 0, -1], [b.x + b.w / 2, b.y + b.h - 7, 0, 1], [b.x + 7, b.y + b.h / 2, -1, 0], [b.x + b.w - 7, b.y + b.h / 2, 1, 0]];
      for (const [x, y, fx, fy] of cands) { const dd = (x - tx) ** 2 + (y - ty) ** 2; if (dd < bd && !solidAt(x + fx * 30, y + fy * 30)) { bd = dd; best = { x, y, fx, fy }; } }
    }
    Object.assign(p, best || { x: tx, y: ty, fx: 0, fy: 1 });
  }
  const placeById = Object.fromEntries(PLACES.map((p) => [p.id, p]));

  /* ───────── bridge to the V0.9 game and its engine ───────── */
  const GL = () => window.__GLW;
  const E = () => window.__GLE;
  const state = () => (GL() ? GL().st() : null);
  const routes = () => (window.__GL ? window.__GL.routes() : {});
  function routeItems(name, arg) {
    const st = state(); if (!st) return [];
    try { const r = routes()[name]; return r ? (r(st, arg).items || []) : []; } catch { return []; }
  }
  const age = () => (state() ? state().age : 0);
  const myOrg = () => { const st = state(); return st && st.gang && st.gang.org; };
  function gameAct(fn, title) { const g = GL(); if (!g) return false; try { return g.act(fn, title); } catch (e) { console.warn('act failed', e); return false; } }
  function carried() { const st = state(); if (!st || !st.life) return null; return (st.life.guns || []).find((g) => g.id === st.life.carrying) || null; }
  const gunName = (g) => (g && E() && E().Mi[g.kind] ? E().Mi[g.kind].name : 'Gun');
  function controller(dId) {
    const st = state(); const d = st && st.districts && st.districts[dId];
    if (!d) return null;
    let best = null, bv = 0;
    for (const [org, v] of Object.entries(d.influence || {})) if (v > bv) { bv = v; best = org; }
    const o = best && st.orgs[best];
    return o && bv >= 20 ? { id: best, name: o.short || o.name, color: o.color, pct: bv } : null;
  }
  const orgOf = (id) => { const st = state(); return st && st.orgs && st.orgs[id]; };

  /* ───────── renderer, scene, sky ───────── */
  const cv = $('#glw-canvas');
  const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700;
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.autoClear = false;
  const scene = new T.Scene();
  const vmScene = new T.Scene(); // first-person hands and gun, drawn on top
  const SKY_DAY = new T.Color('#9cc6ea'), SKY_DUSK = new T.Color('#e39a72'), SKY_NIGHT = new T.Color('#08111f');
  scene.background = SKY_DAY.clone();
  scene.fog = new T.Fog(SKY_DAY.clone(), 120, mobile ? 320 : 440);
  // sky dome with a horizon glow
  const skyU = { top: { value: new T.Color('#4d8fd1') }, bottom: { value: new T.Color('#cfe3f2') } };
  const sky = new T.Mesh(new T.SphereGeometry(600, 24, 12), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.08,0.0,1.0); gl_FragColor = vec4(mix(bottom, top, pow(h,0.7)),1.0); }',
  }));
  scene.add(sky);
  const camera = new T.PerspectiveCamera(72, 1, 0.05, 700);
  const hemi = new T.HemisphereLight('#e6f1ff', '#7a6f63', 1.5);
  const sun = new T.DirectionalLight('#fff3dc', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(hemi, sun, sun.target);
  const flash = new T.PointLight('#ffcf7a', 0, 14, 2); scene.add(flash);
  vmScene.add(new T.HemisphereLight('#ffffff', '#6a6a6a', 2.2));
  const vmSun = new T.DirectionalLight('#ffffff', 2.2); vmSun.position.set(1, 2, 1); vmScene.add(vmSun);
  let baseFov = 72;
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; baseFov = w < h ? 80 : 72; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  /* ───────── static city ───────── */
  const nightU = { value: 0 };
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
  const box = new T.BoxGeometry(1, 1, 1);
  const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpV = new T.Vector3(), tmpS = new T.Vector3(), tmpC = new T.Color(), UP = new T.Vector3(0, 1, 0);
  function inst(geo, material, n, shadow = true) {
    const m = new T.InstancedMesh(geo, material, Math.max(1, n));
    m.castShadow = shadow; m.receiveShadow = true; m.count = 0; m.frustumCulled = false;
    scene.add(m); return m;
  }
  function putBox(m, i, cx, cy, cz, sx, sy, sz, color, yaw = 0) {
    tmpQ.setFromAxisAngle(UP, yaw);
    tmpM.compose(tmpV.set(cx, cy, cz), tmpQ, tmpS.set(sx, sy, sz));
    m.setMatrixAt(i, tmpM);
    if (color != null) m.setColorAt(i, tmpC.set(color));
  }
  function noiseTex(base, spread, n, size = 128, rep = 0.25) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, size, size);
    for (let k = 0; k < n; k++) { const v = spread[0] + Math.random() * spread[1]; g.fillStyle = `rgb(${v},${v + 2},${v + 5})`; g.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const water = new T.Mesh(new T.PlaneGeometry(W * M * 3, H * M * 3), mat('#1f5a82', { roughness: 0.15, metalness: 0.3 }));
  water.rotation.x = -Math.PI / 2; water.position.set((W * M) / 2, -0.6, (H * M) / 2); water.receiveShadow = true; scene.add(water);
  const asphalt = mat('#ffffff', { map: noiseTex('#45494f', [55, 45], 1400), roughness: 0.82 });
  {
    const wallMat = mat('#7d8a8f');
    for (const d of districts) {
      const g = new T.ExtrudeGeometry(new T.Shape(d.poly.map(([x, y]) => new T.Vector2(x * M, y * M))), { depth: 1.2, bevelEnabled: false });
      g.rotateX(Math.PI / 2);
      const uv = g.attributes.uv, pos = g.attributes.position;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, pos.getX(k), pos.getZ(k));
      const mesh = new T.Mesh(g, [asphalt, wallMat]); mesh.receiveShadow = true; scene.add(mesh);
    }
  }
  {
    const dashes = [];
    for (let j = 0; j <= NY; j++) for (let x = 10; x < W; x += 40) { const y = j * CELL + ROAD / 2; if (roadAt(x, y) && (x % CELL) > ROAD + 8) dashes.push([x, y, 0]); }
    for (let i = 0; i <= NX; i++) for (let y = 10; y < H; y += 40) { const x = i * CELL + ROAD / 2; if (roadAt(x, y) && (y % CELL) > ROAD + 8) dashes.push([x, y, Math.PI / 2]); }
    const m = inst(box, new T.MeshStandardMaterial({ color: '#d9b64a', roughness: 0.6 }), dashes.length, false);
    dashes.forEach(([x, y, a], k) => putBox(m, k, x * M, 0.015, y * M, 2.2, 0.02, 0.14, null, a)); m.count = dashes.length;
    const cw = [];
    for (const b of blocks) for (let k = 0; k < 6; k++) { cw.push([b.x - ROAD + 10 + k * 10, b.y - 7, 0]); cw.push([b.x - 7, b.y - ROAD + 10 + k * 10, 1]); }
    const c = inst(box, new T.MeshStandardMaterial({ color: '#d8dcdf', roughness: 0.6 }), cw.length, false);
    cw.forEach(([x, y, r], k) => putBox(c, k, x * M, 0.015, y * M, r ? 1.0 : 0.5, 0.02, r ? 0.5 : 1.0, null)); c.count = cw.length;
  }
  const walkMesh = inst(box, mat('#ffffff', { map: noiseTex('#b9bdc0', [150, 60], 900, 128, 0.5) }), blocks.length, false);
  const lotMesh = inst(box, mat('#ffffff'), blocks.length, false);
  blocks.forEach((b, k) => {
    putBox(walkMesh, k, (b.x + b.w / 2) * M, 0.09, (b.y + b.h / 2) * M, b.w * M, 0.18, b.h * M, '#c4c8cb');
    putBox(lotMesh, k, (b.x + b.w / 2) * M, 0.1, (b.y + b.h / 2) * M, (b.w - 2 * WALK) * M, 0.2, (b.h - 2 * WALK) * M, b.park ? '#5f8f49' : b.lot);
  });
  walkMesh.count = lotMesh.count = blocks.length;
  { const courts = blocks.filter((b) => b.court); const cm = inst(box, mat('#b8643a'), courts.length, false); courts.forEach((b, k) => putBox(cm, k, (b.court.x + b.court.w / 2) * M, 0.21, (b.court.y + b.court.h / 2) * M, b.court.w * M, 0.02, b.court.h * M, null)); cm.count = courts.length; }
  const bMat = mat('#ffffff', { roughness: 0.85 });
  bMat.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = nightU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 gwp = modelMatrix * instanceMatrix * vec4(transformed, 1.0); vWP = gwp.xyz; vWN = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uNight;')
      .replace('void main() {', 'void main() { float winGlow = 0.0;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vWN.y > 0.5) { diffuseColor.rgb *= 0.62; }
        else if (vWP.y > 0.4) {
          float u = abs(vWN.x) > 0.5 ? vWP.z : vWP.x;
          vec2 g = vec2(u / 2.8, (vWP.y - 0.4) / 3.3);
          vec2 f = fract(g);
          float brick = step(0.92, fract(vWP.y / 0.28)) * 0.06 + step(0.96, fract((u + floor(vWP.y / 0.28) * 0.12) / 0.5)) * 0.05;
          diffuseColor.rgb *= 1.0 - brick;
          float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.3, f.y) * step(f.y, 0.82);
          float ground = step(vWP.y, 3.6);
          float hsh = fract(sin(dot(floor(g) + floor(vWP.xz / 30.0) * 7.0, vec2(12.9898, 78.233))) * 43758.5453);
          vec3 glass = vec3(0.18, 0.24, 0.31) + vec3(0.22, 0.26, 0.3) * (1.0 - uNight) * (0.6 + 0.4 * f.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, glass, win * (1.0 - ground * 0.5) * 0.92);
          float sill = step(0.2, f.x) * step(f.x, 0.8) * step(0.26, f.y) * step(f.y, 0.3);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75), sill * 0.6);
          winGlow = win * step(0.5, hsh) * uNight;
          diffuseColor.rgb *= 1.0 - step(fract(vWP.y / 3.3), 0.04) * 0.15;
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.78, 0.45) * winGlow * 1.2;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (vWN.y < 0.5 && vWP.y > 0.4) { vec2 gg = fract(vec2((abs(vWN.x) > 0.5 ? vWP.z : vWP.x) / 2.8, (vWP.y - 0.4) / 3.3)); float ww = step(0.22, gg.x) * step(gg.x, 0.78) * step(0.3, gg.y) * step(gg.y, 0.82); roughnessFactor = mix(roughnessFactor, 0.12, ww); }');
  };
  {
    const bm = inst(box, bMat, solids.length, true);
    solids.forEach((b, k) => putBox(bm, k, (b.x + b.w / 2) * M, b.m / 2 + 0.2, (b.y + b.h / 2) * M, b.w * M, b.m, b.h * M, b.c));
    bm.count = solids.length;
    // cornices, roof units and water towers
    const corn = inst(box, mat('#8f8a84'), solids.length, false);
    solids.forEach((b, k) => putBox(corn, k, (b.x + b.w / 2) * M, b.m + 0.35, (b.y + b.h / 2) * M, b.w * M + 0.5, 0.35, b.h * M + 0.5, null)); corn.count = solids.length;
    const tops = solids.filter((b) => b.m > 14);
    const tm = inst(box, mat('#9aa0a5'), tops.length, true);
    tops.forEach((b, k) => putBox(tm, k, (b.x + b.w * 0.3) * M, b.m + 1.4, (b.y + b.h * 0.35) * M, Math.min(5, b.w * M * 0.3), 2.4, Math.min(4, b.h * M * 0.3), null)); tm.count = tops.length;
    const wt = solids.filter((b, k) => b.m < 16 && b.m > 7 && k % 5 === 0);
    const tank = inst(new T.CylinderGeometry(1.3, 1.3, 2.6, 10), mat('#6e5442'), wt.length, true);
    const legs = inst(new T.CylinderGeometry(0.08, 0.08, 2.2, 4), mat('#2f2f2f'), wt.length, false);
    wt.forEach((b, k) => { putBox(tank, k, (b.x + b.w * 0.6) * M, b.m + 3.6, (b.y + b.h * 0.5) * M, 1, 1, 1, null); putBox(legs, k, (b.x + b.w * 0.6) * M, b.m + 1.3, (b.y + b.h * 0.5) * M, 6, 1, 6, null); });
    tank.count = legs.count = wt.length;
    // ground floor awnings on the rowhouse and downtown streets
    const aw = [];
    for (const b of solids) if (b.m < 50 && b.w > 26) { const k = aw.length; if (k % 3 === 0) aw.push(b); }
    const awm = inst(box, mat('#ffffff', { roughness: 0.7 }), aw.length, true);
    aw.forEach((b, k) => putBox(awm, k, (b.x + b.w / 2) * M, 3.1, (b.y - 4) * M, Math.min(b.w * M * 0.8, 6), 0.12, 1.3, ['#7a1f1f', '#1f4d7a', '#2f6b3a', '#6b4b1f', '#333'][k % 5])); awm.count = aw.length;
  }
  {
    const trunk = inst(new T.CylinderGeometry(0.18, 0.25, 2.4, 6), mat('#5b4331'), trees.length, true);
    const crown = inst(new T.IcosahedronGeometry(1.8, 1), mat('#ffffff', { flatShading: true }), trees.length, true);
    trees.forEach((t, k) => { putBox(trunk, k, t.x * M, 1.4, t.y * M, t.s, t.s, t.s, null); putBox(crown, k, t.x * M, 3.6 * t.s + 0.3, t.y * M, t.s, t.s * 1.1, t.s, ['#3f7d3a', '#4d8c41', '#356e33'][k % 3], k); });
    trunk.count = crown.count = trees.length;
  }
  const lampGlow = new T.MeshBasicMaterial({ color: '#8b8f93' });
  {
    const pts = [];
    for (const b of blocks) { pts.push([b.x + 5, b.y + 5]); pts.push([b.x + b.w - 5, b.y + b.h - 5]); }
    const pole = inst(new T.CylinderGeometry(0.08, 0.1, 6, 5), mat('#3c4248'), pts.length, false);
    const lamp = inst(new T.BoxGeometry(0.7, 0.2, 0.4), lampGlow, pts.length, false);
    pts.forEach(([x, y], k) => { putBox(pole, k, x * M, 3.2, y * M, 1, 1, 1, null); putBox(lamp, k, x * M, 6.2, y * M, 1, 1, 1, null); });
    pole.count = lamp.count = pts.length;
    // light pools under the lamps at night
    const pool = inst(new T.CircleGeometry(4, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffcf80', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), pts.length, false);
    pool.receiveShadow = false;
    pts.forEach(([x, y], k) => putBox(pool, k, x * M, 0.2, y * M, 1, 1, 1, null)); pool.count = pts.length;
    var lampPool = pool.material;
  }

  /* ───────── sprites ───────── */
  function textSprite(text, color, icon, scale = 1) {
    const c = document.createElement('canvas'); const g = c.getContext('2d');
    const fs = 44; g.font = `700 ${fs}px -apple-system, BlinkMacSystemFont, sans-serif`;
    const tw = g.measureText(text).width, iw = icon ? fs * 1.4 : 0;
    c.width = Math.ceil(tw + iw + 44); c.height = 76;
    g.font = `700 ${fs}px -apple-system, BlinkMacSystemFont, sans-serif`;
    g.fillStyle = 'rgba(9,18,30,.82)'; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 22); g.fill();
    g.strokeStyle = color; g.lineWidth = 4; g.stroke(); g.textBaseline = 'middle';
    if (icon) { g.font = `${fs}px serif`; g.fillText(icon, 18, 40); g.font = `700 ${fs}px -apple-system, BlinkMacSystemFont, sans-serif`; }
    g.fillStyle = color; g.fillText(text, 22 + iw, 40);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: true, fog: false }));
    s.scale.set((c.width / c.height) * 0.9 * scale, 0.9 * scale, 1); s.renderOrder = 5;
    return s;
  }
  const ringGeo = new T.TorusGeometry(2.0, 0.08, 6, 40);
  for (const p of PLACES) {
    const ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.85 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(p.x * M, 0.3, p.y * M); scene.add(ring);
    const beam = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 40, 8, 1, true), new T.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.3, depthWrite: false, fog: false }));
    beam.position.set(p.x * M, 20, p.y * M); scene.add(beam);
    const lab = textSprite(p.name, p.color, p.ic, 1.0); lab.position.set(p.x * M, 4.6, p.y * M); scene.add(lab);
    p.ring = ring; p.beam = beam; p.lab = lab;
  }

  /* ───────── people (one instanced rig) ───────── */
  const HMAX = 220;
  const pm = (c, r = 0.8) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const capsule = (r, l) => new T.CapsuleGeometry(r, l, 4, 8);
  const parts = {
    torso: inst(capsule(0.2, 0.42), pm('#ffffff'), HMAX),
    hips: inst(new T.BoxGeometry(0.3, 0.22, 0.42), pm('#ffffff'), HMAX),
    head: inst(new T.SphereGeometry(0.135, 14, 10), pm('#ffffff', 0.6), HMAX),
    hair: inst(new T.SphereGeometry(0.142, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), pm('#ffffff', 0.9), HMAX),
    legL: inst(capsule(0.085, 0.66), pm('#ffffff'), HMAX),
    legR: inst(capsule(0.085, 0.66), pm('#ffffff'), HMAX),
    armL: inst(capsule(0.06, 0.5), pm('#ffffff'), HMAX),
    armR: inst(capsule(0.06, 0.5), pm('#ffffff'), HMAX),
    shoeL: inst(new T.BoxGeometry(0.28, 0.1, 0.13), pm('#111111', 0.5), HMAX),
    shoeR: inst(new T.BoxGeometry(0.28, 0.1, 0.13), pm('#111111', 0.5), HMAX),
    gun: inst(new T.BoxGeometry(0.26, 0.1, 0.05), pm('#1a1a1a', 0.4), HMAX),
  };
  for (const k of Object.keys(parts)) parts[k].setColorAt(0, tmpC.set('#ffffff'));
  const hm = new T.Matrix4(), pmx = new T.Matrix4(), rmx = new T.Matrix4(), omx = new T.Matrix4(), base = new T.Matrix4();
  const hide = new T.Matrix4().makeScale(0, 0, 0);
  function placePart(mesh, idx, pivot, rotZ, rotX, off, color) {
    pmx.makeTranslation(pivot[0], pivot[1], pivot[2]);
    rmx.makeRotationZ(rotZ); if (rotX) rmx.multiply(omx.makeRotationX(rotX));
    omx.makeTranslation(off[0], off[1], off[2]);
    hm.copy(base).multiply(pmx).multiply(rmx).multiply(omx);
    mesh.setMatrixAt(idx, hm);
    if (color) mesh.setColorAt(idx, tmpC.set(color));
  }
  function drawHuman(i, h) {
    tmpQ.setFromAxisAngle(UP, -h.face);
    base.compose(tmpV.set(h.x * M, 0.2 + (h.down > 0 ? 0.22 : 0), h.y * M), tmpQ, tmpS.set(1, 1, 1));
    if (h.down > 0) base.multiply(omx.makeRotationZ(Math.PI / 2));
    const sw = h.down > 0 ? 0 : Math.sin(h.step) * 0.6 * Math.min(1, h.moving || 0);
    const punch = h.punchT > 0 ? Math.sin((1 - h.punchT / 0.25) * Math.PI) : 0;
    const flinch = h.flinch > 0 ? h.flinch * 2 : 0;
    placePart(parts.torso, i, [0, 1.22, 0], -flinch * 0.4, 0, [0, 0, 0], h.shirt);
    placePart(parts.hips, i, [0, 0.9, 0], 0, 0, [0, 0, 0], h.pants);
    placePart(parts.head, i, [0, 1.66, 0], 0, 0, [0.01, 0, 0], h.skin);
    placePart(parts.hair, i, [0, 1.68, 0], 0, 0, [-0.01, 0, 0], h.hair || '#1a1410');
    placePart(parts.legL, i, [0, 0.88, -0.11], sw, 0, [0, -0.41, 0], h.pants);
    placePart(parts.legR, i, [0, 0.88, 0.11], -sw, 0, [0, -0.41, 0], h.pants);
    placePart(parts.shoeL, i, [0, 0.88, -0.11], sw, 0, [0.06, -0.83, 0], null);
    placePart(parts.shoeR, i, [0, 0.88, 0.11], -sw, 0, [0.06, -0.83, 0], null);
    const aim = h.aim ? 1 : 0;
    placePart(parts.armL, i, [0, 1.44, -0.27], aim ? Math.PI / 2.2 : -sw * 0.8, aim ? 0.35 : 0, [0, -0.27, 0], h.shirt);
    placePart(parts.armR, i, [0, 1.44, 0.27], aim ? Math.PI / 2 : sw * 0.8 + punch * 1.6, 0, [0, -0.27, 0], h.skin);
    if (aim) placePart(parts.gun, i, [0, 1.44, 0.27], Math.PI / 2, 0, [0.04, -0.58, 0], null); else parts.gun.setMatrixAt(i, hide);
  }

  /* ───────── cars ───────── */
  const CMAX = 360;
  const carBody = inst(new T.BoxGeometry(4.4, 0.75, 1.95), mat('#ffffff', { roughness: 0.28, metalness: 0.55 }), CMAX);
  const carHood = inst(new T.BoxGeometry(1.3, 0.2, 1.9), mat('#ffffff', { roughness: 0.28, metalness: 0.55 }), CMAX);
  const carCab = inst(new T.BoxGeometry(2.25, 0.66, 1.78), mat('#121a24', { roughness: 0.08, metalness: 0.7 }), CMAX);
  const wheelGeo = new T.CylinderGeometry(0.36, 0.36, 0.26, 14); wheelGeo.rotateX(Math.PI / 2);
  const carWheel = inst(wheelGeo, mat('#151515'), CMAX * 4, false);
  const carLight = inst(new T.BoxGeometry(0.08, 0.16, 0.42), new T.MeshBasicMaterial({ color: '#ffffff' }), CMAX * 4, false);
  const carBar = inst(new T.BoxGeometry(0.3, 0.14, 1.4), new T.MeshBasicMaterial({ color: '#ffffff' }), 40, false);
  for (const m of [carBody, carHood, carLight, carBar]) m.setColorAt(0, tmpC.set('#ffffff'));
  const cm4 = new T.Matrix4();
  function drawCar(i, c, barIdx) {
    tmpQ.setFromAxisAngle(UP, -c.a);
    base.compose(tmpV.set(c.x * M, 0.2, c.y * M), tmpQ, tmpS.set(1, 1, 1));
    cm4.makeTranslation(0, 0.72, 0); carBody.setMatrixAt(i, hm.copy(base).multiply(cm4)); carBody.setColorAt(i, tmpC.set(c.c));
    cm4.makeTranslation(1.45, 1.1, 0); carHood.setMatrixAt(i, hm.copy(base).multiply(cm4)); carHood.setColorAt(i, tmpC.set(c.c));
    cm4.makeTranslation(-0.3, 1.42, 0); carCab.setMatrixAt(i, hm.copy(base).multiply(cm4));
    const wx = [1.35, 1.35, -1.35, -1.35], wz = [0.92, -0.92, 0.92, -0.92];
    for (let k = 0; k < 4; k++) { cm4.makeTranslation(wx[k], 0.36, wz[k]); if (k < 2) cm4.multiply(omx.makeRotationY(-(c.steerVis || 0))); carWheel.setMatrixAt(i * 4 + k, hm.copy(base).multiply(cm4)); }
    const lx = [2.2, 2.2, -2.2, -2.2], lz = [0.66, -0.66, 0.66, -0.66];
    for (let k = 0; k < 4; k++) { cm4.makeTranslation(lx[k], 0.82, lz[k]); carLight.setMatrixAt(i * 4 + k, hm.copy(base).multiply(cm4)); carLight.setColorAt(i * 4 + k, tmpC.set(k < 2 ? (nightU.value > 0.3 ? '#fffbe0' : '#d9d2b6') : c.brake ? '#ff2a2a' : '#8a1d1d')); }
    if (c.kind === 'cop' && barIdx != null) { cm4.makeTranslation(-0.3, 1.82, 0); carBar.setMatrixAt(barIdx, hm.copy(base).multiply(cm4)); carBar.setColorAt(barIdx, tmpC.set(Math.floor(sirenT * 6) % 2 ? '#ff2b2b' : '#2b6bff')); }
  }

  /* ───────── first-person viewmodel: hands, the engine gun, the steering wheel ───────── */
  const vm = new T.Group(); vmScene.add(vm);
  const vmCam = new T.PerspectiveCamera(60, 1, 0.01, 10);
  const skinM = new T.MeshStandardMaterial({ color: '#8a5a3a', roughness: 0.55 });
  const sleeveM = new T.MeshStandardMaterial({ color: '#1f2a36', roughness: 0.9 });
  const steelM = new T.MeshStandardMaterial({ color: '#5a5e66', roughness: 0.28, metalness: 0.8 });
  const gripM = new T.MeshStandardMaterial({ color: '#26282c', roughness: 0.7 });
  const gunVM = new T.Group();
  {
    const slide = new T.Mesh(new T.BoxGeometry(0.05, 0.045, 0.24), steelM); slide.position.set(0, 0.03, -0.06);
    const frame = new T.Mesh(new T.BoxGeometry(0.045, 0.03, 0.2), gripM); frame.position.set(0, -0.003, -0.05);
    const grip = new T.Mesh(new T.BoxGeometry(0.045, 0.12, 0.06), gripM); grip.position.set(0, -0.06, 0.03); grip.rotation.x = 0.25;
    const guard = new T.Mesh(new T.TorusGeometry(0.022, 0.005, 4, 10, Math.PI), gripM); guard.position.set(0, -0.025, -0.02); guard.rotation.set(0, Math.PI / 2, Math.PI);
    const sightF = new T.Mesh(new T.BoxGeometry(0.008, 0.012, 0.01), steelM); sightF.position.set(0, 0.058, -0.17);
    const sightR = new T.Mesh(new T.BoxGeometry(0.03, 0.012, 0.01), steelM); sightR.position.set(0, 0.058, 0.05);
    const hand = new T.Mesh(new T.BoxGeometry(0.07, 0.08, 0.1), skinM); hand.position.set(0.006, -0.06, 0.04);
    const arm = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 0.45, 8), sleeveM); arm.rotation.x = Math.PI / 2 - 0.25; arm.position.set(0.02, -0.12, 0.28);
    const hand2 = new T.Mesh(new T.BoxGeometry(0.06, 0.07, 0.09), skinM); hand2.position.set(-0.035, -0.07, 0.02);
    const arm2 = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 0.45, 8), sleeveM); arm2.rotation.set(Math.PI / 2 - 0.25, 0, -0.5); arm2.position.set(-0.12, -0.13, 0.26);
    gunVM.add(slide, frame, grip, guard, sightF, sightR, hand, arm, hand2, arm2);
    gunVM.userData.slide = slide;
  }
  const muzzle = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0 }));
  muzzle.position.set(0, 0.03, -0.21); muzzle.scale.set(1, 1, 2.2); gunVM.add(muzzle);
  const fistsVM = new T.Group();
  {
    for (const side of [-1, 1]) {
      const f = new T.Mesh(new T.SphereGeometry(0.038, 12, 10), skinM); f.scale.set(1, 0.85, 1.25); f.position.set(side * 0.2, -0.2, -0.46);
      const a = new T.Mesh(new T.CylinderGeometry(0.032, 0.042, 0.5, 10), sleeveM); a.rotation.x = Math.PI / 2 - 0.35; a.position.set(side * 0.23, -0.29, -0.22);
      const g = new T.Group(); g.add(f, a); g.userData.side = side; fistsVM.add(g);
    }
  }
  const wheelVM = new T.Group();
  {
    const rim = new T.Mesh(new T.TorusGeometry(0.19, 0.018, 8, 28), new T.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.6 }));
    const hub = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.04, 12), new T.MeshStandardMaterial({ color: '#2a2a2a' })); hub.rotation.x = Math.PI / 2;
    const dash = new T.Mesh(new T.BoxGeometry(1.6, 0.18, 0.4), new T.MeshStandardMaterial({ color: '#1b1d21', roughness: 0.85 })); dash.position.set(0.25, -0.1, -0.2);
    const gauge = new T.Mesh(new T.CircleGeometry(0.05, 18), new T.MeshBasicMaterial({ color: '#86c5ff' })); gauge.position.set(0, 0.0, -0.005);
    const w = new T.Group(); w.add(rim, hub); wheelVM.add(w, dash); w.userData.wheel = true; wheelVM.userData.w = w; dash.add(gauge); gauge.position.set(-0.25, 0.091, 0.05); gauge.rotation.x = -Math.PI / 2;
    wheelVM.position.set(-0.05, -0.33, -0.55); wheelVM.rotation.x = -0.35;
  }
  vm.add(gunVM, fistsVM, wheelVM);

  /* ───────── actors ───────── */
  const SKIN = ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#5c3a21', '#a0662f', '#3d2414'];
  const SHIRT = ['#c0392b', '#2e86de', '#27ae60', '#e67e22', '#8e44ad', '#ecf0f1', '#34495e', '#16a085', '#222222', '#f1c40f'];
  const PANTS = ['#2c3e50', '#1b1b1b', '#3d4a5c', '#5b4a3a', '#2d3436', '#465a72'];
  const HAIR = ['#120d09', '#1a1410', '#2b1d14', '#3a2a1c', '#0b0b0b'];
  const CAR_COLORS = ['#b03a2e', '#1f2d3d', '#e8ecef', '#7f8c8d', '#138d75', '#ca6f1e', '#6c3483', '#2471a3', '#d4ac0d', '#111111', '#7b241c'];
  const home = placeById.home, yard = placeById.crew_bellmont;
  const saved = (() => { try { return JSON.parse(store.get('glw-pos') || 'null'); } catch { return null; } })();
  const player = { x: home.x, y: home.y + 24 * home.fy, face: Math.PI / 2, v: 0, car: null, moving: 0, hp: 100, hurtT: 0, punchT: 0, cool: 0, down: 0, bob: 0, jump: 0, jv: 0 };
  if (saved && !solidAt(saved.x, saved.y)) { player.x = saved.x; player.y = saved.y; }
  const look = { yaw: Math.PI / 2, pitch: 0, carLook: 0 };
  const weapon = { drawn: false, mag: 0, magSize: 12, reloadT: 0, ads: false, recoil: 0, kick: 0, lastGun: null, swap: 0 };
  const cars = [], peds = [];
  let wanted = 0, wantedClock = 0, bustClock = 0, sirenT = 0, shake = 0, carView = 'chase';
  function makeCar(x, y, a, kind, c) { return { x, y, a, v: 0, c, kind, steerVis: 0 }; }
  {
    const r = rng(99);
    for (const b of blocks) {
      for (let n = 0; n < 2; n++) {
        if (r() < 0.4) continue;
        const side = Math.floor(r() * 4);
        const lane = side < 2 ? (side === 0 ? b.y - 12 : b.y + b.h + 12) : (side === 2 ? b.x - 12 : b.x + b.w + 12);
        const along = 40 + r() * (CELL - ROAD - 80), horiz = side < 2;
        const x = horiz ? b.x + along : lane, y = horiz ? lane : b.y + along;
        if (!solidAt(x, y) && !cars.some((c) => Math.hypot(c.x - x, c.y - y) < 60)) cars.push(makeCar(x, y, horiz ? 0 : Math.PI / 2, 'parked', CAR_COLORS[Math.floor(r() * CAR_COLORS.length)]));
      }
    }
  }
  function spawnTraffic() {
    for (const c of cars.slice()) if (c.kind === 'traffic' && Math.hypot(c.x - player.x, c.y - player.y) > 2600) cars.splice(cars.indexOf(c), 1);
    let n = cars.filter((c) => c.kind === 'traffic').length, guard = 0;
    while (n < (mobile ? 18 : 26) && guard++ < 40 && cars.length < CMAX - 12) {
      const ang = Math.random() * Math.PI * 2, dist = 700 + Math.random() * 1300;
      const node = nearestRoadNode(player.x + Math.cos(ang) * dist, player.y + Math.sin(ang) * dist);
      if (!roadAt(node.x, node.y)) continue;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => roadAt(node.x + dx * CELL * 0.5, node.y + dy * CELL * 0.5));
      if (!dirs.length) continue;
      const [dx, dy] = pickA(dirs);
      const c = makeCar(node.x - dy * 16, node.y + dx * 16, Math.atan2(dy, dx), 'traffic', pickA(CAR_COLORS));
      c.dx = dx; c.dy = dy; c.v = 120; c.next = { x: node.x + dx * CELL, y: node.y + dy * CELL };
      cars.push(c); n++;
    }
  }
  function newPed(x, y, extra) { return { x, y, skin: pickA(SKIN), shirt: pickA(SHIRT), pants: pickA(PANTS), hair: pickA(HAIR), face: 0, step: Math.random() * 6, moving: 1, down: 0, flee: 0, hp: 100, punchT: 0, flinch: 0, ...extra }; }
  function spawnPeds() {
    for (const p of peds.slice()) if (!p.named && !p.crew && Math.hypot(p.x - player.x, p.y - player.y) > 1800) peds.splice(peds.indexOf(p), 1);
    let n = peds.filter((p) => !p.named && !p.crew).length, guard = 0;
    while (n < (mobile ? 30 : 44) && guard++ < 60 && peds.length < HMAX - 4) {
      const b = pickA(blocks);
      const d = Math.hypot(b.x - player.x, b.y - player.y);
      if (d > 1500 || d < 250) continue;
      const side = Math.floor(Math.random() * 4);
      peds.push(newPed(side === 2 ? b.x + 7 : side === 3 ? b.x + b.w - 7 : b.x + 20 + Math.random() * (b.w - 40), side === 0 ? b.y + 7 : side === 1 ? b.y + b.h - 7 : b.y + 20 + Math.random() * (b.h - 40), { blk: b, dir: Math.random() < 0.5 ? 1 : -1, sp: 40 + Math.random() * 30 }));
      n++;
    }
  }
  const tags = new Map();
  function tagFor(p, text, color) { const s = textSprite(text, color, null, 0.3); scene.add(s); tags.set(p, s); }
  function dropTag(p) { const s = tags.get(p); if (s) { scene.remove(s); s.material.map.dispose(); s.material.dispose(); tags.delete(p); } }
  // people you know (not in a crew) stand around their part of town
  const SPOTS = { bellmont: [[50, 200], [70, 184], [60, 236]], linden: [[150, 156]], northgate: [[86, 90]], harlow: [[60, 330]], rook: [[288, 226]], ashford: [[206, 90]], calder: [[300, 70]], pier: [[250, 300]] };
  let namedSig = '';
  function syncNamed() {
    const st = state(); if (!st) return;
    const known = Object.values(st.people || {}).filter((p) => p.known && p.status === 'active' && !p.org && (p.city || 'harlow') === (st.city || 'harlow') && p.id !== 'amir').slice(0, 8);
    const sig = known.map((p) => p.id).join(',');
    if (sig === namedSig) return;
    namedSig = sig;
    for (const p of peds.slice()) if (p.named) { peds.splice(peds.indexOf(p), 1); dropTag(p); }
    const used = {};
    known.forEach((pp, k) => {
      const dId = byId[pp.home] ? pp.home : 'bellmont';
      const spots = SPOTS[dId] || SPOTS.bellmont;
      const u = (used[dId] = (used[dId] || 0) + 1) - 1;
      const [mx, my] = spots[u % spots.length];
      let x = mx * S + ((u * 37) % 60) - 30, y = my * S + ((u * 53) % 40);
      for (let t = 0; t < 40 && solidAt(x, y); t++) { x += 13; y += 7; }
      const r = rng(k * 31 + pp.name.length);
      const words = pp.name.split(' ');
      const label = words[0] === 'Ms.' || words[0] === 'Mr.' ? words.slice(0, 2).join(' ') : words[0];
      const ped = newPed(x, y, { named: pp.id, label, skin: SKIN[Math.floor(r() * SKIN.length)], moving: 0, idle: r() * 6 });
      peds.push(ped); tagFor(ped, label, '#ffffff');
    });
  }

  /* ───────── crews: the engine's real members, on their home blocks ───────── */
  const crews = PLACES.filter((p) => p.org).map((p) => ({ org: p.org, place: p, members: [], state: 'idle', alertT: 0, started: false, kills: [], wounded: [], shots: 0, awayT: 0, respawnT: 0 }));
  const crewByOrg = Object.fromEntries(crews.map((c) => [c.org, c]));
  const isMine = (cr) => cr.org === myOrg();
  function quote(name) { const m = /"([^"]+)"/.exec(name); return m ? m[1] : name.split(' ')[0]; }
  function spawnCrew(cr) {
    for (const m of cr.members) { const i = peds.indexOf(m); if (i >= 0) peds.splice(i, 1); dropTag(m); }
    Object.assign(cr, { members: [], state: 'idle', alertT: 0, started: false, kills: [], wounded: [], shots: 0, awayT: 0 });
    const st = state(); const o = orgOf(cr.org); if (!st || !o || o.status !== 'active') return;
    const mine = isMine(cr);
    // named members from the engine first (bosses stay off the corner), then unnamed affiliates
    const named = Object.values(st.people).filter((p) => p.org === cr.org && p.status === 'active' && p.id !== 'amir' && (mine || (p.rank || 0) < 4)).sort((a, b) => (b.rank || 0) - (a.rank || 0));
    const n = mine ? Math.min(6, named.length) : 6;
    const armedP = clamp(((o.personality && o.personality.aggression) || 50) / 100, 0.15, 0.9);
    const p = cr.place;
    for (let k = 0; k < n; k++) {
      const pp = named[k] || null;
      const ang = (k / n) * Math.PI * 2;
      let x = p.x + p.fx * 46 + Math.cos(ang) * 50, y = p.y + p.fy * 46 + Math.sin(ang) * 50;
      for (let t = 0; t < 30 && solidAt(x, y); t++) { x -= p.fx * 8; y -= p.fy * 8; }
      if (solidAt(x, y)) { x = p.x; y = p.y; }
      const r = rng((pp ? pp.name.length * 97 : k * 13) + cr.org.length);
      const m = newPed(x, y, { crew: cr, person: pp ? pp.id : null, name: pp ? pp.name : `${o.short || o.name} affiliate`, shirt: k % 3 === 2 ? '#1b1b1b' : o.color, pants: PANTS[Math.floor(r() * PANTS.length)], skin: SKIN[Math.floor(r() * SKIN.length)], hp: 100, hx: x, hy: y, armed: r() < armedP, cool: 1 + Math.random(), sp: 0, moving: 0, face: Math.atan2(-p.fy, -p.fx) });
      cr.members.push(m); peds.push(m);
      tagFor(m, pp ? quote(pp.name) : (o.short || o.name), mine ? '#c9a7ff' : o.color);
    }
  }
  const opps = (cr) => !isMine(cr) && cr.state !== 'gone';

  /* ───────── input: first-person look and move ───────── */
  const keys = {};
  const stick = { on: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  const lookPtr = { id: null, lx: 0, ly: 0, moved: 0 };
  let locked = false, lockFailed = false, fireHeld = false, sens = Number(store.get('glw-sens')) || 1;
  const inUI = () => phoneOpen || sheetOpen() || mapOpen || bagOpen() || menuOpen();
  addEventListener('keydown', (e) => {
    if (inUI()) { if (e.key === 'Escape') { closeSheet(); closePhone(); closeBag(); if (mapOpen) toggleMap(); } return; }
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase(); keys[k] = true;
    if (k === 'e' || k === 'enter') { act(); e.preventDefault(); }
    if (k === 'f') { carToggle(); e.preventDefault(); }
    if (k === 'p' || k === 'tab') { openPhone(); e.preventDefault(); }
    if (k === 'm') { toggleMap(); e.preventDefault(); }
    if (k === 'i' || k === 'b') { openBag(); e.preventDefault(); }
    if (k === 'q' || k === '1') { toggleDraw(); e.preventDefault(); }
    if (k === 'r') { reload(); e.preventDefault(); }
    if (k === 'v') { carView = carView === 'chase' ? 'cockpit' : 'chase'; toast(carView === 'chase' ? 'Outside view' : 'Driver view'); }
    if (k === ' ' && !player.car && !player.jump) { player.jv = 4.2; player.jump = 0.001; e.preventDefault(); }
    if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; fireHeld = false; });
  // desktop: pointer lock, mouse look, left fire, right aim. If the viewer blocks pointer lock, drag to look.
  document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; $('#glw-click').style.display = !locked && !mobile && !lockFailed && !inUI() ? 'flex' : 'none'; });
  document.addEventListener('pointerlockerror', () => { lockFailed = true; $('#glw-click').style.display = 'none'; toast('Drag to look · click to shoot · right-click to aim'); });
  $('#glw-click').addEventListener('click', () => { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => { lockFailed = true; $('#glw-click').style.display = 'none'; }); } catch { lockFailed = true; } $('#glw-click').style.display = 'none'; });
  addEventListener('mousemove', (e) => {
    if (!locked || inUI()) return;
    turn(e.movementX, e.movementY, 0.0022);
  });
  function turn(dx, dy, k) {
    k *= sens * (weapon.ads ? 0.55 : 1);
    if (player.car && carView === 'cockpit') look.carLook = clamp(look.carLook + dx * k, -1.6, 1.6);
    else look.yaw += dx * k;
    look.pitch = clamp(look.pitch - dy * k, -1.35, 1.35);
  }
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    if (inUI()) return;
    if (e.pointerType === 'mouse') {
      if (e.button === 2) { weapon.ads = true; return; }
      if (locked) { fireHeld = true; fire(); return; }
      if (!lockFailed) { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => { lockFailed = true; }); } catch { lockFailed = true; } }
      lookPtr.id = e.pointerId; lookPtr.lx = e.clientX; lookPtr.ly = e.clientY; lookPtr.moved = 0; cv.setPointerCapture(e.pointerId);
      return;
    }
    if (e.clientX < innerWidth * 0.45 && !stick.on) {
      stick.on = true; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.dx = stick.dy = 0;
      stickEl.style.display = 'block'; stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px'; knob.style.transform = '';
    } else if (lookPtr.id == null) { lookPtr.id = e.pointerId; lookPtr.lx = e.clientX; lookPtr.ly = e.clientY; lookPtr.moved = 0; }
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', (e) => {
    if (stick.on && e.pointerId === stick.id) {
      let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const m = Math.hypot(dx, dy), R = 54;
      if (m > R) { dx = (dx / m) * R; dy = (dy / m) * R; }
      stick.dx = dx / R; stick.dy = dy / R; knob.style.transform = `translate(${dx}px, ${dy}px)`;
    } else if (e.pointerId === lookPtr.id) {
      const dx = e.clientX - lookPtr.lx, dy = e.clientY - lookPtr.ly; lookPtr.moved += Math.abs(dx) + Math.abs(dy);
      turn(dx, dy, e.pointerType === 'mouse' ? 0.004 : 0.0065);
      lookPtr.lx = e.clientX; lookPtr.ly = e.clientY;
    }
  });
  const endPtr = (e) => {
    if (e.pointerType === 'mouse') { if (e.button === 2) weapon.ads = false; fireHeld = false; if (e.pointerId === lookPtr.id) { if (lookPtr.moved < 6 && lockFailed) fire(); lookPtr.id = null; } return; }
    if (e.pointerId === stick.id) { stick.on = false; stick.id = null; stick.dx = stick.dy = 0; stickEl.style.display = 'none'; }
    if (e.pointerId === lookPtr.id) lookPtr.id = null;
  };
  cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
  addEventListener('mouseup', (e) => { if (e.button === 2) weapon.ads = false; if (e.button === 0) fireHeld = false; });
  const stickEl = $('#glw-stick'), knob = stickEl.querySelector('i');
  const holdBtn = (el, on, off) => {
    el.addEventListener('pointerdown', (e) => { on(); el.classList.add('on'); e.preventDefault(); e.stopPropagation(); });
    const o = () => { off(); el.classList.remove('on'); };
    el.addEventListener('pointerup', o); el.addEventListener('pointerleave', o); el.addEventListener('pointercancel', o);
  };
  let runHeld = false;
  holdBtn($('#glw-run'), () => (runHeld = true), () => (runHeld = false));
  holdBtn($('#glw-fire'), () => { fireHeld = true; fire(); }, () => (fireHeld = false));
  $('#glw-aim').addEventListener('click', () => { weapon.ads = !weapon.ads; $('#glw-aim').classList.toggle('on', weapon.ads); });
  $('#glw-reload').addEventListener('click', reload);
  $('#glw-jump').addEventListener('click', () => { if (!player.car && !player.jump) { player.jv = 4.2; player.jump = 0.001; } else if (player.car) { carView = carView === 'chase' ? 'cockpit' : 'chase'; } });
  $('#glw-act').addEventListener('click', act);
  $('#glw-prompt').addEventListener('click', act);
  $('#glw-phonebtn').addEventListener('click', () => openPhone());
  $('#glw-decide').addEventListener('click', () => openPhone());
  $('#glw-mini').addEventListener('click', toggleMap);
  $('#glw-bagbtn').addEventListener('click', openBag);
  $('#glw-draw').addEventListener('click', toggleDraw);

  /* ───────── toasts / objective ───────── */
  function toast(text, tone) {
    const el = document.createElement('div');
    el.className = 'glw-card glw-toast' + (tone ? ' ' + tone : '');
    el.textContent = text;
    const bx = $('#glw-toasts'); bx.appendChild(el);
    while (bx.children.length > 3) bx.firstChild.remove();
    setTimeout(() => el.remove(), 3600);
  }
  function setObjective(title, line) {
    const el = $('#glw-obj');
    if (!title) { el.style.display = 'none'; return; }
    el.style.display = 'block'; el.querySelector('b').textContent = title; el.querySelector('span').textContent = line || '';
  }

  /* ───────── phone ───────── */
  const phone = $('#phone');
  let phoneOpen = false;
  function openPhone(routeStack) {
    const g = GL();
    if (g && routeStack) g.nav(routeStack);
    phoneOpen = true; phone.classList.add('open');
    for (const k in keys) keys[k] = false; fireHeld = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function closePhone() {
    if (!phoneOpen) return;
    phoneOpen = false; phone.classList.remove('open');
    const g = GL();
    if (g && !g.decisions() && g.sheet()) g.clear();
    if (g && !g.decisions()) g.nav([]);
  }
  $('#phone-close').addEventListener('click', closePhone);

  /* ───────── sheets ───────── */
  const sheet = $('#glw-sheet');
  const sheetOpen = () => sheet.style.display === 'flex';
  function closeSheet() { sheet.style.display = 'none'; }
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  function freeUI() { for (const k in keys) keys[k] = false; fireHeld = false; if (document.pointerLockElement) document.exitPointerLock(); }
  function expand(menu) {
    const out = [];
    for (const m of menu) {
      if (m.sec) out.push({ section: m.sec });
      else if (m.world === 'job') out.push(...jobItems());
      else if (m.person) {
        const p = state() && state().people[m.person];
        if (p && p.known) out.push(...routeItems('person', m.person).map((it) => ({ ...it, _parent: ['person', m.person] })));
        else out.push({ label: 'Say hello', hint: 'You don’t really know them yet', open: ['relationships'] });
      } else if (m.route) {
        const items = routeItems(m.route, m.arg).filter((it) => it.section || !m.filter || m.filter.test(it.label));
        out.push(...items.filter((it, k, a) => !(it.section && (!a[k + 1] || a[k + 1].section))).map((it) => ({ ...it, _parent: [m.route, m.arg] })));
      } else out.push(m);
    }
    return out;
  }
  function showSheet(title, sub, ic, menu) {
    freeUI();
    const items = typeof menu === 'function' ? menu() : expand(menu);
    const inn = sheet.querySelector('.in');
    inn.innerHTML = '';
    const hd = document.createElement('div'); hd.className = 'hd';
    hd.innerHTML = '<div class="ic"></div><div><h2></h2><p></p></div><button class="x" aria-label="Close">×</button>';
    hd.querySelector('.ic').textContent = ic; hd.querySelector('h2').textContent = title; hd.querySelector('p').textContent = sub;
    hd.querySelector('.x').onclick = closeSheet;
    inn.appendChild(hd);
    let any = false;
    for (const it of items) {
      if (it.section) { const s = document.createElement('div'); s.className = 'sec'; s.textContent = it.section; inn.appendChild(s); continue; }
      if (it.text) { const p = document.createElement('p'); p.className = 'otext'; p.textContent = it.text; inn.appendChild(p); continue; }
      if (!it.label) continue;
      any = true;
      const b = document.createElement('button'); b.className = 'it' + (it.open || it.input || (!it.run && !it.go && it._parent) ? ' phone' : '');
      const dis = typeof it.disabled === 'string' ? it.disabled : it.disabled ? 'Not available right now' : '';
      b.innerHTML = '<b></b><span></span>';
      b.querySelector('b').textContent = it.label;
      const sp = b.querySelector('span'); sp.textContent = dis || it.hint || ''; if (dis) sp.className = 'why';
      b.disabled = !!dis;
      b.onclick = () => runItem(it);
      inn.appendChild(b);
    }
    if (!any && !items.some((i) => i.text)) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Nothing to do here right now.'; inn.appendChild(e); }
    sheet.style.display = 'flex';
  }
  let awaiting = 0;
  function showOutcome(parent) {
    const g = GL(); if (!g) return;
    if (g.decisions()) { awaiting = 0; openPhone(); return; }
    const o = g.sheet();
    if (!o) { if (--awaiting > 0) setTimeout(() => showOutcome(parent), 40); return; }
    awaiting = 0; freeUI();
    const inn = sheet.querySelector('.in');
    inn.innerHTML = '<div class="sec"></div><div class="hd"><div><h2></h2></div></div><p class="otext"></p>';
    inn.querySelector('.sec').textContent = o.error ? 'Not possible' : 'Outcome';
    inn.querySelector('h2').textContent = o.title || '';
    inn.querySelector('.otext').textContent = typeof o.text === 'string' ? o.text : '';
    const ok = document.createElement('button'); ok.className = 'it'; ok.innerHTML = '<b>Continue</b>';
    ok.onclick = () => { g.clear(); closeSheet(); };
    inn.appendChild(ok);
    if (parent && parent[0]) {
      const more = document.createElement('button'); more.className = 'it phone'; more.innerHTML = '<b>Open in phone</b><span>See the full screen in the game</span>';
      more.onclick = () => { g.clear(); closeSheet(); openPhone([parent.filter((x) => x != null)]); };
      inn.appendChild(more);
    }
    sheet.style.display = 'flex';
  }
  function engineResult(fn, title) { awaiting = 12; gameAct(fn, title); setTimeout(() => showOutcome(null), 30); }
  function runItem(it) {
    const g = GL(); if (!g) return;
    closeSheet();
    if (it.go) { it.go(); return; }
    if (it.open) { openPhone([it.open]); return; }
    if (it.run && !it.input) { awaiting = 12; g.item(it, it.label); setTimeout(() => showOutcome(it._parent), 30); return; }
    openPhone(it._parent && it._parent[0] ? [it._parent.filter((x) => x != null)] : []);
  }

  /* ───────── inventory: the engine's guns ───────── */
  const bag = $('#glw-bag');
  const bagOpen = () => bag.style.display === 'flex';
  function closeBag() { bag.style.display = 'none'; }
  bag.addEventListener('click', (e) => { if (e.target === bag) closeBag(); });
  function openBag() {
    freeUI();
    const st = state(); const life = st && st.life ? st.life : { guns: [], carrying: null };
    const inn = bag.querySelector('.in'); inn.innerHTML = '';
    const hd = document.createElement('div'); hd.className = 'hd'; hd.innerHTML = '<div class="ic">🎒</div><div><h2>Inventory</h2><p></p></div><button class="x" aria-label="Close">×</button>';
    hd.querySelector('p').textContent = `${money(st ? st.cash : 0)} cash${st && st.dirty ? ` · ${money(st.dirty)} dirty` : ''}`;
    hd.querySelector('.x').onclick = closeBag; inn.appendChild(hd);
    const sec = (t) => { const s = document.createElement('div'); s.className = 'sec'; s.textContent = t; inn.appendChild(s); };
    const btn = (label, hint, fn, on) => { const b = document.createElement('button'); b.className = 'it' + (on ? ' on' : ''); b.innerHTML = '<b></b><span></span>'; b.querySelector('b').textContent = label; b.querySelector('span').textContent = hint; b.onclick = fn; inn.appendChild(b); };
    sec('On you');
    btn('✊  Hands', life.carrying ? 'Leave the gun at home' : 'Nothing carried', () => { closeBag(); if (life.carrying) { gameAct((s) => { window.__GLE.Y2(s, null); return null; }); weapon.drawn = false; toast('You leave the gun at home'); } }, !life.carrying);
    for (const gn of life.guns || []) {
      const on = gn.id === life.carrying;
      btn(`🔫  ${gunName(gn)}`, on ? (weapon.drawn ? 'In your hand · Q to put it away' : 'Tucked in your waistband · Q to pull it') : `Since ${gn.since} · tap to carry it`, () => {
        closeBag();
        if (!on) { gameAct((s) => { window.__GLE.Y2(s, gn.id); return null; }); toast(`You carry the ${gunName(gn).toLowerCase()}`); }
        weapon.drawn = true; weapon.swap = 0.35;
      }, on);
    }
    if (!(life.guns || []).length) { const p = document.createElement('p'); p.className = 'otext'; p.textContent = 'No guns. The plug at the Pier Nine docks sells street guns, or buy one from your phone.'; inn.appendChild(p); }
    sec('Get one');
    btn('🗺️  Route to the plug', 'Pier Nine docks · street guns', () => { closeBag(); setRoute(placeById.plug.x, placeById.plug.y, 'The plug'); });
    btn('📱  Gun store in your phone', 'Licensed or street', () => { closeBag(); openPhone([['guns']]); });
    bag.style.display = 'flex';
  }
  function toggleDraw() {
    if (player.car) return;
    const g = carried();
    if (!g) { toast('No gun on you. Open your inventory (I) or see the plug.'); return; }
    weapon.drawn = !weapon.drawn; weapon.swap = 0.35; weapon.ads = false;
    if (weapon.drawn && weapon.lastGun !== g.id) { weapon.lastGun = g.id; weapon.magSize = g.kind === 'licensed' ? 15 : 12; weapon.mag = weapon.magSize; }
  }
  function reload() {
    if (!weapon.drawn || weapon.reloadT > 0 || weapon.mag === weapon.magSize) return;
    weapon.reloadT = 1.4;
  }

  /* ───────── shooting ───────── */
  const rayO = new T.Vector3(), rayD = new T.Vector3();
  const fx = { sparks: [], tracers: [] };
  const sparkGeo = new T.SphereGeometry(0.05, 5, 4);
  function puff(x, y, z, color, n = 6, size = 1) {
    for (let k = 0; k < n; k++) {
      const m = new T.Mesh(sparkGeo, new T.MeshBasicMaterial({ color, transparent: true }));
      m.position.set(x, y, z); m.scale.setScalar(size * (0.6 + Math.random()));
      scene.add(m); fx.sparks.push({ m, v: new T.Vector3((Math.random() - 0.5) * 3, Math.random() * 2.5, (Math.random() - 0.5) * 3), t: 0.35 + Math.random() * 0.2 });
    }
  }
  const tracerMat = new T.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.85 });
  function tracer(a, b) {
    const len = a.distanceTo(b); if (len < 0.5) return;
    const m = new T.Mesh(box, tracerMat.clone());
    m.scale.set(0.025, 0.025, len); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b);
    scene.add(m); fx.tracers.push({ m, t: 0.08 });
  }
  // closest hit along the camera ray: a body capsule or a head sphere, unless a wall is nearer
  function hitScan(o, d, maxD) {
    const wallD = clearDist(o.x / M, o.z / M, (o.x + d.x * maxD) / M, (o.z + d.z * maxD) / M) * M / Math.max(0.05, Math.hypot(d.x, d.z));
    let best = null, bt = Math.min(maxD, wallD);
    for (const p of peds) {
      if (p.down > 0) continue;
      const px = p.x * M, pz = p.y * M;
      const dx = px - o.x, dz = pz - o.z;
      const tAlong = dx * d.x + dz * d.z; // horizontal projection
      if (tAlong < 0 || tAlong > bt + 1) continue;
      // head
      const hy = 1.86;
      const hx = px - o.x, hyy = hy - o.y, hz = pz - o.z;
      const th = hx * d.x + hyy * d.y + hz * d.z;
      if (th > 0) { const cx = o.x + d.x * th - px, cy = o.y + d.y * th - hy, cz = o.z + d.z * th - pz; if (cx * cx + cy * cy + cz * cz < 0.17 * 0.17 && th < bt) { bt = th; best = { p, head: true, t: th }; continue; } }
      // body: vertical capsule, test the ray at its closest horizontal approach
      const h2 = d.x * d.x + d.z * d.z; if (h2 < 1e-6) continue;
      const tb = (dx * d.x + dz * d.z) / h2;
      const cx = o.x + d.x * tb - px, cz = o.z + d.z * tb - pz;
      if (cx * cx + cz * cz < 0.3 * 0.3) { const yy = o.y + d.y * tb; if (yy > 0.2 && yy < 1.75 && tb > 0 && tb < bt) { bt = tb; best = { p, head: false, t: tb }; } }
    }
    return { hit: best, dist: bt, wall: !best && wallD < maxD };
  }
  function fire() {
    if (inUI() || player.down > 0 || player.car) return;
    if (!weapon.drawn) { punch(); return; }
    if (weapon.reloadT > 0 || player.cool > 0) return;
    if (weapon.mag <= 0) { reload(); return; }
    weapon.mag--; player.cool = 0.16; weapon.recoil = 1; weapon.kick = 1;
    camera.getWorldPosition(rayO); camera.getWorldDirection(rayD);
    const spread = weapon.ads ? 0.004 : 0.02 + Math.min(1, player.moving) * 0.025;
    rayD.x += (Math.random() - 0.5) * spread; rayD.y += (Math.random() - 0.5) * spread; rayD.z += (Math.random() - 0.5) * spread; rayD.normalize();
    const r = hitScan(rayO, rayD, 90);
    const end = rayO.clone().addScaledVector(rayD, r.dist);
    const muzzleW = rayO.clone().addScaledVector(rayD, 0.6).add(new T.Vector3(0, -0.12, 0));
    tracer(muzzleW, end);
    flash.position.copy(muzzleW); flash.intensity = 30;
    look.pitch = clamp(look.pitch + 0.028, -1.35, 1.35); look.yaw += (Math.random() - 0.5) * 0.012;
    if (r.hit) {
      const p = r.hit.p;
      puff(end.x, end.y, end.z, '#8a0f0f', 8, 1.2);
      hurt(p, r.hit.head ? 150 : 38, Math.atan2(rayD.z, rayD.x), r.hit.head);
      hitmarker(p.hp <= 0, r.hit.head);
    } else if (r.wall || end.y < 0.25) puff(end.x, Math.max(0.2, end.y), end.z, '#cfc6b8', 5, 0.8);
    shotsFired(player.x, player.y, true);
    if (weapon.mag <= 0) setTimeout(reload, 250);
  }
  function punch() {
    if (player.cool > 0) return;
    player.cool = 0.45; player.punchT = 0.25;
    let best = null, bd = 22;
    for (const p of peds) { if (p.down > 0) continue; const d = Math.hypot(p.x - player.x, p.y - player.y); const da = Math.abs(angDiff(look.yaw, Math.atan2(p.y - player.y, p.x - player.x))); if (d < bd && da < 0.7) { bd = d; best = p; } }
    if (best) { hurt(best, 18, look.yaw, false, true); hitmarker(best.hp <= 0, false); }
  }
  function hitmarker(kill, head) {
    const h = $('#glw-hitm'); h.className = kill ? 'kill' : head ? 'head' : 'on';
    clearTimeout(hitmarker.t); hitmarker.t = setTimeout(() => (h.className = ''), kill ? 380 : 160);
  }
  function hurt(p, dmg, a, head, melee) {
    if (p.named && !p.crew) { p.flee = 6; if (melee || Math.random() < 0.5) addWanted(1, 'Assault. Someone called it in'); }
    p.hp -= dmg; p.flinch = 0.2;
    const nx = p.x + Math.cos(a) * (melee ? 12 : 4), ny = p.y + Math.sin(a) * (melee ? 12 : 4);
    if (!solidAt(nx, ny)) { p.x = nx; p.y = ny; }
    if (p.crew) {
      if (isMine(p.crew)) { toast('That’s your own people', 'bad'); }
      aggro(p.crew);
    } else if (!p.named) { p.flee = 6; if (Math.random() < 0.5 || copNearPlayer()) addWanted(1, melee ? 'Assault. Someone called it in' : 'Shots fired. Police are on the way'); }
    if (p.hp <= 0) {
      p.hp = 0;
      // fists knock people out; bullets kill
      if (melee) { p.down = p.crew ? 25 : 10; if (p.crew) toast(`${p.name.split(' ')[0]} is out cold`, 'good'); return; }
      p.down = 1e9; p.dead = true; dropTag(p);
      if (p.crew) { p.crew.kills.push(p); toast(`${p.person ? quote(p.name) : 'One of them'} is down${head ? ' · headshot' : ''}`, 'good'); }
      else if (p.named) { recordStreetKill(p); }
      else { recordStreetKill(p); }
    }
  }
  const copNearPlayer = () => cars.some((k) => k.kind === 'cop' && Math.hypot(k.x - player.x, k.y - player.y) < 700);
  function shotsFired(x, y, byPlayer) {
    for (const p of peds) if (!p.crew && !p.named && Math.hypot(p.x - x, p.y - y) < 500) p.flee = 6;
    if (byPlayer) {
      for (const cr of crews) if (Math.hypot(cr.place.x - x, cr.place.y - y) < 600) { cr.shots++; if (!isMine(cr)) aggro(cr); }
      if (wanted < 2 && Math.random() < 0.35) addWanted(1, 'Shots fired. Police are on the way');
    }
  }
  function aggro(cr) {
    if (isMine(cr)) return;
    if (cr.state !== 'hostile') { cr.state = 'hostile'; cr.started = true; toast(`${(orgOf(cr.org) || {}).short || cr.org} are shooting back`, 'bad'); }
  }
  function hurtPlayer(dmg, fromX, fromY) {
    if (player.down > 0) return;
    player.hp -= dmg; player.hurtT = 0; shake = Math.max(shake, 0.2);
    $('#glw-hurt').style.opacity = 0.75;
    if (fromX != null) { const a = Math.atan2(fromY - player.y, fromX - player.x) - look.yaw; const d = $('#glw-dmgdir'); d.style.transform = `rotate(${a + Math.PI / 2}rad)`; d.style.opacity = 1; }
    if (player.hp <= 0) knockedOut();
  }

  /* ───────── the engine owns every killing ───────── */
  function spotName(x, y) { const d = districtAt(x, y); const pl = PLACES.reduce((b, p) => (Math.hypot(p.x - x, p.y - y) < (b ? Math.hypot(b.x - x, b.y - y) : 400) ? p : b), null); return pl ? pl.name : d ? d.name : 'Harlow'; }
  function streetWitnesses(x, y) { return peds.filter((p) => !p.crew && !p.down && Math.hypot(p.x - x, p.y - y) < 400).length + cars.filter((c) => c.kind === 'traffic' && Math.hypot(c.x - x, c.y - y) < 400).length; }
  // one shooting = one case file and one incident, exactly like the engine's own shootings
  function engineShooting(s, { spot, district, killed, wounded, witnessN, org }) {
    const X = window.__GLE;
    const gun = X.So(s);
    const people = killed.filter((p) => p.person && s.people[p.person] && s.people[p.person].status === 'active');
    const nKilled = killed.length;
    const allegation = nKilled ? (nKilled > 1 ? 'Murder (multiple victims)' : 'Murder') : 'Assault with a firearm';
    const evidence = 25 + Math.floor(Math.random() * 25) + witnessN * 4 + (gun && gun.kind === 'licensed' ? 10 : 0);
    const f = X.rt(s, { title: `Shooting at ${spot}`, allegation, sev: 3, involved: people.map((p) => p.person), witnesses: [], evidence, district });
    f.gun = gun ? gun.kind : 'street';
    const names = killed.map((p) => (p.person && s.people[p.person] ? s.people[p.person].name : p.name));
    const L = X.mr(s, { category: nKilled ? 'homicide' : 'shooting', location: district, actors: ['amir'], victims: people.map((p) => p.person), outcome: nKilled ? `Killed: ${names.join(', ')}` : `Wounded: ${wounded.length}`, injuries: wounded.filter((p) => p.person).map((p) => p.person), fatalities: people.map((p) => p.person), witnesses: [], cases: [f.id] });
    f.incidentId = L.id;
    X.Ee(s, 'shootings');
    X.k(s, { heat: 20 + Math.max(0, nKilled - 1) * 6, notoriety: 10 + nKilled * 2, fear: 8 + nKilled * 2, respect: nKilled ? 5 : 2, happy: nKilled ? -12 : -5 });
    s.flags.guilt = (s.flags.guilt || 0) + (nKilled ? 3 : 1);
    X.J(s, 'incident:' + L.id, { fear: 5 + nKilled, community: nKilled ? -8 : -4, local: 2 }, `${allegation} at ${spot}`);
    for (const p of people) X.yl(s, p.person, `was shot and killed at ${spot}`, null);
    // unnamed affiliates come out of the organization's headcount
    const o = org && s.orgs[org];
    const anon = killed.length - people.length;
    if (o && o.w9 && anon > 0) o.w9.cohort = Math.max(0, (o.w9.cohort || 0) - anon);
    X.xi(s, `Shooting at ${spot}: ${nKilled ? nKilled + ' killed' : 'nobody killed'}.`);
    return { names, caseId: f.id, nKilled };
  }
  function recordStreetKill(p) {
    const spot = spotName(p.x, p.y), d = districtAt(p.x, p.y);
    const w = streetWitnesses(p.x, p.y);
    addWanted(2, 'Someone’s down. Police are coming');
    gameAct((s) => { const r = engineShooting(s, { spot, district: d ? d.id : null, killed: [p], wounded: [], witnessN: w, org: null }); return `I shot and killed ${r.names[0] === p.name ? 'a man' : r.names[0]} at ${spot}. ${w ? `${w} people saw it happen.` : 'Nobody was around.'} Police will be looking into this.`; }, 'Shooting');
  }

  /* ───────── crew AI ───────── */
  function updateCrews(dt) {
    for (const cr of crews) {
      if (!cr.members.length) { cr.respawnT -= dt; if (cr.respawnT <= 0) spawnCrew(cr); continue; }
      const p = cr.place, o = orgOf(cr.org);
      const dHome = Math.hypot(player.x - p.x, player.y - p.y);
      const alive = cr.members.filter((m) => m.down <= 0);
      if (opps(cr) && cr.state === 'idle' && dHome < 260) {
        cr.state = 'alert'; cr.alertT = 0;
        toast(`${o ? o.short || o.name : cr.org}: “${pickA(['You lost?', 'Who you with?', 'Wrong block.', 'Keep it moving.', 'You from Bellmont?'])}”`, 'bad');
      }
      if (cr.state === 'alert') {
        cr.alertT += dt;
        if (dHome > 340) cr.state = 'idle';
        else if ((cr.alertT > 6 && dHome < 170) || (weapon.drawn && dHome < 220 && cr.alertT > 1.2)) aggro(cr);
      }
      for (const m of cr.members) {
        if (m.down > 0) { if (!m.dead && m.down < 1e8) { m.down -= dt; if (m.down <= 0) m.hp = 50; } continue; }
        if (m.flinch > 0) m.flinch -= dt;
        m.cool -= dt;
        const tx = player.car ? player.car.x : player.x, ty = player.car ? player.car.y : player.y;
        const d = Math.hypot(tx - m.x, ty - m.y);
        if (cr.state === 'hostile' && player.down <= 0) {
          m.face = Math.atan2(ty - m.y, tx - m.x);
          m.aim = m.armed;
          const see = los(m.x, m.y, tx, ty);
          if (m.armed) {
            // keep distance, find a line of sight, shoot in bursts
            if (!see || d > 280) moveToward(m, tx, ty, 140, dt);
            else if (d < 90) moveToward(m, m.x - (tx - m.x), m.y - (ty - m.y), 110, dt);
            else { m.moving = 0; m.strafe = (m.strafe || (Math.random() < 0.5 ? 1 : -1)); const sa = m.face + Math.PI / 2 * m.strafe; const nx = m.x + Math.cos(sa) * 50 * dt, ny = m.y + Math.sin(sa) * 50 * dt; if (!solidAt(nx, ny)) { m.x = nx; m.y = ny; m.moving = 0.6; m.step += dt * 6; } else m.strafe *= -1; }
            if (see && d < 320 && m.cool <= 0) {
              m.cool = 0.7 + Math.random() * 0.9;
              const hit = Math.random() < clamp(0.5 - d / 900 - (player.moving > 0.5 ? 0.12 : 0) - (player.car ? 0.15 : 0), 0.05, 0.6);
              const from = new T.Vector3(m.x * M, 1.45, m.y * M), to = new T.Vector3(tx * M + (hit ? 0 : (Math.random() - 0.5) * 3), hit ? 1.4 : 1 + Math.random(), ty * M + (hit ? 0 : (Math.random() - 0.5) * 3));
              tracer(from, to); flash.position.copy(from); flash.intensity = Math.max(flash.intensity, 14);
              shotsFired(m.x, m.y, false);
              if (hit) hurtPlayer(player.car ? 5 : 9 + Math.random() * 6, m.x, m.y);
              if (!wanted && Math.random() < 0.3) addWanted(1, 'Shots fired on the block');
            }
          } else if (!player.car) {
            if (d > 18) moveToward(m, tx, ty, 190, dt);
            else { m.moving = 0; if (m.cool <= 0) { m.cool = 0.8 + Math.random() * 0.5; m.punchT = 0.25; hurtPlayer(8, m.x, m.y); } }
          } else m.moving = 0;
        } else {
          m.aim = false;
          if (Math.hypot(m.hx - m.x, m.hy - m.y) > 6) moveToward(m, m.hx, m.hy, 60, dt); else m.moving = 0;
          if (cr.state === 'alert' || (isMine(cr) && Math.hypot(player.x - m.x, player.y - m.y) < 120)) m.face = Math.atan2(player.y - m.y, player.x - m.x);
        }
        if (m.punchT > 0) m.punchT -= dt;
      }
      if (cr.started) {
        const allDown = alive.length === 0;
        cr.awayT = dHome > 650 ? cr.awayT + dt : 0;
        if (allDown || cr.awayT > 6) resolveFight(cr, allDown ? 'won' : 'left');
      }
    }
  }
  function moveToward(m, tx, ty, sp, dt) {
    const a = Math.atan2(ty - m.y, tx - m.x);
    const nx = m.x + Math.cos(a) * sp * dt, ny = m.y + Math.sin(a) * sp * dt;
    if (!solidAt(nx, m.y)) m.x = nx; if (!solidAt(m.x, ny)) m.y = ny;
    m.face = a; m.moving = 1; m.step += dt * sp / 14;
  }
  function resolveFight(cr, how) {
    const o = orgOf(cr.org) || { name: cr.org, short: cr.org };
    const killed = cr.kills.slice(), shots = cr.shots;
    const knocked = cr.members.filter((m) => !m.dead && m.down > 0).length;
    const dName = byId[cr.place.d] ? byId[cr.place.d].name : 'their block';
    cr.started = false; cr.state = how === 'won' ? 'beaten' : 'idle';
    if (how === 'won') cr.respawnT = 180;
    if (how === 'won') setTimeout(() => { for (const m of cr.members) { const i = peds.indexOf(m); if (i >= 0) peds.splice(i, 1); dropTag(m); } cr.members = []; }, 15000);
    if (!killed.length && !knocked && !shots && how !== 'won') return;
    const spot = cr.place.name, w = streetWitnesses(cr.place.x, cr.place.y), mine = myOrg();
    let summary = '';
    gameAct((s) => {
      const X = window.__GLE;
      let text = '';
      if (killed.length || shots) {
        const r = engineShooting(s, { spot, district: cr.place.d, killed, wounded: [], witnessN: w, org: cr.org });
        text += r.nKilled ? `I pulled up on ${o.name} at ${spot} in ${dName}. ${r.names.join(', ')} ${r.nKilled > 1 ? 'are' : 'is'} dead. ` : `I traded shots with ${o.name} at ${spot}. Nobody died. `;
      } else {
        X.Ee(s, 'fights'); X.k(s, { fear: 3 + knocked, notoriety: 2 + knocked, heat: 2 + knocked });
        X.J(s, 'scrap:' + cr.org + ':' + Date.now(), { fear: 2, local: 1 }, `Fight with ${o.name} on their block`);
        text += `I ran up on ${o.name} at ${spot} with my hands and put ${knocked} of them on the ground. `;
      }
      if (how === 'won') {
        X.Ee(s, 'territory');
        const dist = s.districts && s.districts[cr.place.d];
        if (mine && dist && dist.influence) { dist.influence[mine] = clamp((dist.influence[mine] || 0) + 4, 0, 100); if (dist.influence[cr.org] != null) dist.influence[cr.org] = clamp(dist.influence[cr.org] - 4, 0, 100); text += `Their block is empty, and ${s.orgs[mine] ? s.orgs[mine].short : 'we'} just got louder in ${dName}. `; }
        X.gn(s, `${o.name} were run off their own block at ${spot}.`, cr.place.d);
      } else text += 'I got out before it finished. ';
      text += w ? `${w} people saw some of it.` : '';
      summary = text;
      return text.trim();
    }, how === 'won' ? `Spun ${o.short || o.name}'s block` : 'Shootout');
    jobProgress(cr, how, killed.length + knocked);
    awaiting = 12; setTimeout(() => showOutcome(null), 40);
    void summary;
  }
  function knockedOut() {
    player.down = 1; player.hp = 0; weapon.drawn = false; fireHeld = false;
    wanted = 0; wantedClock = 0; bustClock = 0;
    for (const c of cars.slice()) if (c.kind === 'cop') cars.splice(cars.indexOf(c), 1);
    $('#glw-fade').style.opacity = 1;
    setTimeout(() => {
      const fights = crews.filter((c) => c.started);
      // anyone you dropped before they dropped you is still on the engine's books
      for (const cr of fights) if (cr.kills.length) { const o = orgOf(cr.org) || { name: cr.org }; const killed = cr.kills.slice(); const w = streetWitnesses(cr.place.x, cr.place.y); gameAct((s) => { const r = engineShooting(s, { spot: cr.place.name, district: cr.place.d, killed, wounded: [], witnessN: w, org: cr.org }); return `Before ${o.name} got me at ${cr.place.name}, ${r.names.join(', ')} ${r.nKilled > 1 ? 'were' : 'was'} killed.`; }, 'Shootout'); cr.kills = []; }
      for (const cr of fights) { cr.started = false; cr.state = 'idle'; for (const m of cr.members) if (!m.dead) { m.hp = 100; m.down = 0; } }
      if (player.car) { player.car.kind = 'parked'; player.car.v = 0; player.car = null; }
      const h = placeById.hospital; player.x = h.x; player.y = h.y + 24 * h.fy; player.hp = 100; player.down = 0;
      if (job && job.stage === 'hit') failJob('You got hit and woke up at Harlow General');
      engineResult((s) => {
        const X = window.__GLE;
        X.Ee(s, 'injuries');
        X.k(s, { health: -12, happy: -6 });
        const by = fights[0] ? orgOf(fights[0].org) : null;
        return by ? `${by.name} shot me on their block. I woke up at Harlow General with a bandage on my side. Doctors asked questions I did not answer.` : 'I got hurt badly on the street and woke up at Harlow General.';
      }, 'Shot');
      setTimeout(() => ($('#glw-fade').style.opacity = 0), 300);
    }, 1800);
  }

  /* ───────── spin-block jobs from your crew ───────── */
  let job = null; // { org, stage: 'go'|'hit'|'back', from }
  let jobGiver = null;
  function general() {
    const st = state(); const mine = myOrg(); if (!st || !mine) return null;
    if (jobGiver && st.people[jobGiver] && st.people[jobGiver].org === mine && st.people[jobGiver].status === 'active') return st.people[jobGiver];
    const ppl = Object.values(st.people).filter((p) => p.org === mine && p.status === 'active' && p.id !== 'amir').sort((a, b) => (b.rank || 0) - (a.rank || 0));
    return ppl.find((p) => p.rank === 3) || ppl[0] || null;
  }
  function jobItems() {
    const mine = myOrg();
    if (!mine) return [{ text: 'You are not in a crew. Nobody here is giving you work.' }, { label: 'Ask about getting in', hint: 'The crew decides', open: ['orgview', 'bellmont'] }];
    const g = general();
    if (job) return [{ text: `${job.stage === 'back' ? 'Job done. Get back here and show your face.' : `You are on a job: spin ${orgOf(job.org).short}'s block.`}` }, { label: 'Drop the job', hint: 'Nobody will be impressed', go: () => failJob('You dropped the job') }];
    const out = [{ section: g ? `${g.name.replace(/"[^"]+"\s*/, '')} has work` : 'Work' }];
    for (const cr of crews) {
      if (cr.org === mine) continue;
      const o = orgOf(cr.org); if (!o || o.status !== 'active') continue;
      const rel = (() => { const st = state(); const r = st.diplo && (st.diplo[mine + ':' + cr.org] || st.diplo[cr.org + ':' + mine]); return r && r.state ? r.state : null; })();
      out.push({ label: `Spin ${o.short || o.name}'s block`, hint: `${byId[cr.place.d].name}${rel ? ' · ' + rel : ''} · ${cr.members.filter((m) => !m.down).length || 'nobody'} out there right now`, go: () => startJob(cr.org) });
    }
    return out;
  }
  function startJob(org) {
    const cr = crewByOrg[org]; const g = general(); const o = orgOf(org);
    job = { org, stage: 'go', from: g ? g.name : 'The crew' };
    setRoute(cr.place.x, cr.place.y, `${o.short}'s block`);
    toast(`${g ? quote(g.name) : 'The crew'}: “${pickA([`${o.short} been talking. Go see them.`, `Spin ${o.short}'s block. Make it loud.`, `${o.short} need a reminder. Go.`])}”`);
    updateJobUI();
  }
  function jobProgress(cr, how, n) {
    if (!job || job.org !== cr.org) return;
    if (how === 'won') { job.stage = 'back'; job.n = n; setRoute(yard.x, yard.y, 'Back to the block'); toast('Job done. Get back to the block.', 'good'); }
    updateJobUI();
  }
  function failJob(why) { if (!job) return; toast(why, 'bad'); job = null; clearRoute(); updateJobUI(); }
  function finishJob() {
    const o = orgOf(job.org), n = job.n || 0, mine = myOrg();
    const g = general();
    const pay = 600 + n * 350;
    engineResult((s) => {
      const X = window.__GLE;
      X.k(s, { cash: pay, standing: 6 + n, respect: 3 });
      X.J(s, 'job:' + job.org + ':' + Date.now(), { standing: 5, leader: 2, local: 2 }, `Spun ${o.name}'s block for ${s.orgs[mine] ? s.orgs[mine].name : 'the crew'}`);
      if (g && s.people[g.id]) X.M(s, g.id, 6, 8);
      s.gang.work = s.gang.work || {}; s.gang.work.done = (s.gang.work.done || 0) + 1;
      return `${g ? g.name : 'The crew'} heard what happened at ${o.short}'s block before I got back. ${money(pay)} for me, and people on the block look at me different.`;
    }, 'Job paid');
    job = null; clearRoute(); updateJobUI();
  }
  function updateJobUI() {
    if (!job) { setObjective(null); return; }
    const o = orgOf(job.org) || { short: job.org };
    const cr = crewByOrg[job.org];
    if (job.stage === 'go') {
      const d = Math.hypot(cr.place.x - player.x, cr.place.y - player.y);
      setObjective(`Spin ${o.short}'s block`, d > 300 ? `Follow the GPS · ${Math.round(d * M)} m` : `Drop them · ${cr.members.filter((m) => m.down > 0).length}/${cr.members.length} down`);
      if (d < 300) job.stage = 'hit';
    } else if (job.stage === 'hit') setObjective(`Spin ${o.short}'s block`, `Drop them · ${cr.members.filter((m) => m.down > 0).length}/${cr.members.length} down`);
    else { const d = Math.hypot(yard.x - player.x, yard.y - player.y); setObjective('Get back to the block', `Bellmont Houses · ${Math.round(d * M)} m`); if (d < 60) finishJob(); }
  }

  /* ───────── GPS route drawing ───────── */
  let gps = null; // { tx, ty, label, pts, t }
  const gpsMat = new T.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.8, depthWrite: false });
  let gpsMesh = null;
  function setRoute(tx, ty, label) { gps = { tx, ty, label, pts: null, t: 0 }; toast(`GPS: ${label}`); rebuildRoute(); }
  function clearRoute() { gps = null; if (gpsMesh) { scene.remove(gpsMesh); gpsMesh.geometry.dispose(); gpsMesh = null; } }
  function rebuildRoute() {
    if (!gps) return;
    gps.pts = route(player.x, player.y, gps.tx, gps.ty) || [[player.x, player.y], [gps.tx, gps.ty]];
    if (gpsMesh) { scene.remove(gpsMesh); gpsMesh.geometry.dispose(); }
    // a flat ribbon on the road, broken into chevron-like dashes
    const pos = [];
    for (let k = 0; k < gps.pts.length - 1; k++) {
      const [x1, y1] = gps.pts[k], [x2, y2] = gps.pts[k + 1];
      const len = Math.hypot(x2 - x1, y2 - y1); if (len < 1) continue;
      const ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy * 5, ny = ux * 5;
      for (let s = 0; s < len; s += 28) {
        const e = Math.min(len, s + 16);
        const ax = x1 + ux * s, ay = y1 + uy * s, bx = x1 + ux * e, by = y1 + uy * e;
        pos.push(ax + nx, 0.06 / M, ay + ny, bx, 0.06 / M, by, ax - nx, 0.06 / M, ay - ny);
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos.map((v) => v * M), 3));
    gpsMesh = new T.Mesh(g, gpsMat); gpsMesh.renderOrder = 2; scene.add(gpsMesh);
  }

  /* ───────── interaction ───────── */
  let focus = null;
  function findFocus() {
    if (player.car) return { kind: 'exit', label: 'Get out', key: 'F' };
    let best = null, bd = 46;
    for (const p of PLACES) { const d = Math.hypot(p.x - player.x, p.y - player.y); if (d < bd) { bd = d; best = { kind: 'place', ref: p, label: p.name, key: 'E' }; } }
    for (const p of peds) if ((p.named || (p.crew && isMine(p.crew) && p.person)) && !p.down) {
      const d = Math.hypot(p.x - player.x, p.y - player.y);
      const da = Math.abs(angDiff(look.yaw, Math.atan2(p.y - player.y, p.x - player.x)));
      if (d < Math.min(bd, 34) && da < 0.9) { bd = d; best = { kind: 'person', ref: p, label: 'Talk to ' + (p.label || quote(p.name)), key: 'E' }; }
    }
    if (!best) {
      let cb = 38;
      for (const c of cars) if (c.kind !== 'cop') { const d = Math.hypot(c.x - player.x, c.y - player.y); if (d < cb) { cb = d; best = { kind: 'car', ref: c, label: c.kind === 'parked' ? 'Steal car' : 'Jack this car', key: 'F' }; } }
    }
    return best;
  }
  function act() {
    if (inUI()) return;
    const f = focus;
    if (!f) { if (player.car) carToggle(); return; }
    if (f.kind === 'car' || f.kind === 'exit') return carToggle();
    if (f.kind === 'place') { const p = f.ref; jobGiver = null; showSheet(p.name, p.sub, p.ic, p.menu); }
    if (f.kind === 'person') {
      const st = state(); const id = f.ref.named || f.ref.person; const pp = st && st.people[id];
      if (!pp) return;
      const crewGen = f.ref.crew && isMine(f.ref.crew) && (pp.rank || 0) >= 2;
      if (crewGen) jobGiver = pp.id;
      showSheet(pp.name, pp.role || '', '🧍', [...(crewGen ? [{ world: 'job' }] : []), { person: pp.id }, { sec: 'More' }, { label: 'Open their page', hint: 'History, memories, trust', open: [f.ref.crew ? 'gmember' : 'person', pp.id] }]);
    }
  }
  function carToggle() {
    if (phoneOpen) return;
    if (player.car) {
      const c = player.car;
      const ox = Math.cos(c.a + Math.PI / 2) * 30, oy = Math.sin(c.a + Math.PI / 2) * 30;
      let px = c.x - ox, py = c.y - oy;
      if (solidAt(px, py)) { px = c.x + ox; py = c.y + oy; }
      if (solidAt(px, py)) { toast('No room to get out here'); return; }
      player.x = px; player.y = py; c.kind = 'parked'; c.v = 0; c.brake = false; player.car = null; look.yaw = c.a;
      return;
    }
    const f = focus; if (!f || f.kind !== 'car') return;
    const c = f.ref;
    if (age() < 16) { toast(`You're ${age()}. Too young to drive.`); return; }
    const copNear = copNearPlayer();
    const witnesses = peds.filter((p) => !p.down && !p.crew && Math.hypot(p.x - player.x, p.y - player.y) < 260).length;
    if (c.kind === 'traffic') { toast('You pulled the driver out', 'bad'); peds.push(newPed(c.x + 30, c.y + 30, { flee: 5, sp: 90 })); }
    if (copNear || c.kind === 'traffic' || Math.random() < Math.min(0.85, witnesses * 0.22)) addWanted(1, copNear ? 'A cop saw you take that car' : 'Someone called it in');
    else toast('Nobody saw a thing');
    gameAct((s) => { window.__GLE.k(s, { heat: 2 }); return null; });
    if (c.kind !== 'traffic') c.v = 0;
    c.kind = 'player'; player.car = c; weapon.drawn = false; weapon.ads = false; look.carLook = 0; look.yaw = c.a;
  }

  /* ───────── police ───────── */
  function addWanted(n, why) { const was = wanted; wanted = clamp(wanted + n, 0, 5); wantedClock = 0; if (wanted > was) toast(why || 'Police are looking for you', 'bad'); }
  function busted() {
    const stars = wanted;
    wanted = 0; wantedClock = 0; bustClock = 0;
    if (player.car) { player.car.kind = 'parked'; player.car.v = 0; player.car = null; }
    for (const c of cars.slice()) if (c.kind === 'cop') cars.splice(cars.indexOf(c), 1);
    const sp = placeById.court; player.x = sp.x; player.y = sp.y + 24 * sp.fy;
    weapon.drawn = false;
    if (job) failJob('Locked up. The job is off');
    engineResult((s) => {
      const X = window.__GLE;
      const gun = X.So(s);
      let text = `Harlow police caught me after a ${stars}-star chase and booked me at the 14th Precinct.`;
      X.k(s, { heat: 4 * stars });
      s.history.arrests = (s.history.arrests || 0) + 1;
      if (gun) {
        // carrying a gun when stopped is the engine's possession risk; a street gun is seized and charged
        const life = X.We(s);
        life.guns = life.guns.filter((g) => g.id !== gun.id); life.carrying = null;
        if (X.Mi[gun.kind].possession) { X.rt(s, { title: 'Gun possession', allegation: 'Criminal possession of a weapon', sev: 2, evidence: 75, district: 'harlow' }); text += ' They found the street gun on me. That is a possession charge now.'; }
        else text += ' They took the licensed handgun as evidence.';
        X.xi(s, 'Gun seized by police.');
      }
      const fine = Math.min(s.cash || 0, 250 * stars);
      if (fine) { X.k(s, { cash: -fine }); text += ` Bail and fines cost me ${money(fine)}.`; }
      return text;
    }, 'Busted');
  }
  function updateCops(dt) {
    const cops = cars.filter((c) => c.kind === 'cop');
    const want = wanted ? Math.min(1 + wanted, 6) : 0;
    while (cops.length < want) {
      const ang = Math.random() * Math.PI * 2;
      const node = nearestRoadNode(player.x + Math.cos(ang) * 900, player.y + Math.sin(ang) * 900);
      if (solidAt(node.x, node.y)) break;
      const c = makeCar(node.x, node.y, ang + Math.PI, 'cop', '#eef1f4'); cars.push(c); cops.push(c);
    }
    if (!wanted) for (const c of cops) if (Math.hypot(c.x - player.x, c.y - player.y) > 1400) cars.splice(cars.indexOf(c), 1);
    let close = false, seen = false;
    for (const c of cops) {
      const tx = player.car ? player.car.x : player.x, ty = player.car ? player.car.y : player.y;
      const d = Math.hypot(tx - c.x, ty - c.y);
      if (d < 900) seen = true;
      if (wanted) { const da = angDiff(c.a, Math.atan2(ty - c.y, tx - c.x)); c.a += clamp(da, -2.6 * dt, 2.6 * dt); c.steerVis = clamp(da, -0.5, 0.5); c.v = lerp(c.v, d < 50 ? 0 : 300 + wanted * 30, dt * 1.4); if (d < 46) close = true; }
      else c.v = lerp(c.v, 0, dt);
      moveCar(c, dt);
    }
    if (wanted) {
      const pv = player.car ? Math.abs(player.car.v) : player.v;
      if (close && pv < (player.car ? 60 : 110)) { bustClock += dt; if (bustClock > 1.6) busted(); } else bustClock = Math.max(0, bustClock - dt);
      wantedClock = seen ? 0 : wantedClock + dt;
      if (wantedClock > 12) { wanted--; wantedClock = 0; toast(wanted ? 'They’re losing your trail' : 'You lost them', wanted ? '' : 'good'); }
    }
  }

  /* ───────── movement ───────── */
  function moveCar(c, dt) {
    const nx = c.x + Math.cos(c.a) * c.v * dt, ny = c.y + Math.sin(c.a) * c.v * dt;
    const sg = Math.sign(c.v || 1);
    const fx2 = nx + Math.cos(c.a) * 22 * sg, fy2 = ny + Math.sin(c.a) * 22 * sg;
    if (!solidAt(fx2, fy2)) { c.x = nx; c.y = ny; return true; }
    if (!solidAt(fx2, c.y)) { c.x = nx; c.v *= 0.7; return false; }
    if (!solidAt(c.x, fy2)) { c.y = ny; c.v *= 0.7; return false; }
    if (Math.abs(c.v) > 160 && c === player.car) shake = 0.4;
    c.v *= -0.25; return false;
  }
  function updatePlayer(dt) {
    if (player.down > 0) return;
    player.hurtT += dt;
    if (player.hurtT > 5 && player.hp < 100) player.hp = Math.min(100, player.hp + dt * 7);
    if (player.cool > 0) player.cool -= dt;
    if (player.punchT > 0) player.punchT -= dt;
    if (weapon.swap > 0) weapon.swap -= dt;
    if (weapon.reloadT > 0) { weapon.reloadT -= dt; if (weapon.reloadT <= 0) weapon.mag = weapon.magSize; }
    // keep the drawn gun in step with what the engine says you carry
    const g = carried();
    if (!g && weapon.drawn) weapon.drawn = false;
    if (g && weapon.lastGun !== g.id) { weapon.lastGun = g.id; weapon.magSize = g.kind === 'licensed' ? 15 : 12; weapon.mag = weapon.magSize; }
    let fwd = 0, side = 0;
    if (keys['w'] || keys['arrowup']) fwd += 1;
    if (keys['s'] || keys['arrowdown']) fwd -= 1;
    if (keys['a'] || keys['arrowleft']) side -= 1;
    if (keys['d'] || keys['arrowright']) side += 1;
    if (stick.on) { fwd -= stick.dy; side += stick.dx; }
    const m = Math.min(1, Math.hypot(fwd, side));
    if (player.car) {
      const c = player.car;
      let throttle, steer;
      if (stick.on && m > 0.2) { throttle = clamp(-stick.dy * 1.3, -0.8, 1); steer = clamp(stick.dx * 1.4, -1, 1); }
      else { throttle = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 0.7 : 0); steer = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0); }
      const top = keys['shift'] || runHeld ? 620 : 470;
      c.brake = throttle * c.v < 0 || keys[' '];
      c.v += throttle * (throttle * c.v < 0 ? 900 : 430) * dt;
      if (!throttle) c.v = lerp(c.v, 0, dt * 1.5);
      if (keys[' ']) c.v = lerp(c.v, 0, dt * 6);
      c.v = clamp(c.v, -170, top);
      c.a += steer * dt * 2.6 * clamp(Math.abs(c.v) / 220, 0, 1) * Math.sign(c.v || 1);
      c.steerVis = lerp(c.steerVis, steer * 0.45, dt * 10);
      moveCar(c, dt);
      for (const o of cars) if (o !== c && Math.hypot(o.x - c.x, o.y - c.y) < 34) {
        const a = Math.atan2(c.y - o.y, c.x - o.x);
        c.x += Math.cos(a) * 3; c.y += Math.sin(a) * 3;
        if (Math.abs(c.v) > 120) { shake = 0.3; if (o.kind === 'cop') addWanted(1, 'You rammed a cop car'); }
        c.v *= 0.6; if (o.kind === 'traffic') o.v = 0;
      }
      player.x = c.x; player.y = c.y;
      if (carView === 'chase') look.yaw += angDiff(look.yaw, c.a) * Math.min(1, dt * 3);
      else look.yaw = c.a;
      look.carLook = lerp(look.carLook, 0, dt * 0.8);
      for (const p of peds) if (!p.down && Math.abs(c.v) > 90 && Math.hypot(p.x - c.x, p.y - c.y) < 26) {
        if (p.crew && !isMine(p.crew)) { hurt(p, 120, c.a, false, false); continue; }
        p.down = 6; p.flee = 6;
        if (copNearPlayer() || Math.random() < 0.5) addWanted(1, 'Hit and run. Witnesses called it in');
      }
      return;
    }
    const run = (keys['shift'] || runHeld) && !weapon.ads;
    const sp = (run ? 230 : weapon.ads ? 70 : 125) * m;
    if (m > 0.05) {
      const a = look.yaw + Math.atan2(side, fwd);
      const dx = Math.cos(a) * sp * dt, dy = Math.sin(a) * sp * dt;
      if (!solidAt(player.x + dx + Math.sign(dx) * 5, player.y)) player.x += dx;
      if (!solidAt(player.x, player.y + dy + Math.sign(dy) * 5)) player.y += dy;
      player.bob += dt * (run ? 11 : 7.5);
      // bump past people
      for (const p of peds) if (!p.down && Math.hypot(p.x - player.x, p.y - player.y) < 8) { const a2 = Math.atan2(player.y - p.y, player.x - p.x); player.x += Math.cos(a2) * 1.5; player.y += Math.sin(a2) * 1.5; }
    }
    if (player.jump) { player.jump += player.jv * dt; player.jv -= 12 * dt; if (player.jump <= 0) { player.jump = 0; player.jv = 0; } }
    player.moving = m; player.v = sp; player.face = look.yaw;
    if (fireHeld && weapon.drawn) fire();
  }
  function updateTraffic(dt) {
    for (const c of cars) {
      if (c.kind !== 'traffic') continue;
      const ahead = (x, y) => Math.hypot(x - (c.x + c.dx * 46), y - (c.y + c.dy * 46)) < 34;
      let blocked = ahead(player.x, player.y);
      if (!blocked) for (const o of cars) if (o !== c && ahead(o.x, o.y)) { blocked = true; break; }
      if (!blocked) for (const p of peds) if (!p.down && ahead(p.x, p.y)) { blocked = true; break; }
      c.brake = blocked;
      c.v = lerp(c.v, blocked ? 0 : 150, dt * (blocked ? 6 : 1.2));
      c.x += c.dx * c.v * dt; c.y += c.dy * c.v * dt;
      if ((c.next.x - c.x) * c.dx + (c.next.y - c.y) * c.dy <= 0) {
        const nx = c.next.x, ny = c.next.y;
        const opts = [[c.dx, c.dy], [c.dy, -c.dx], [-c.dy, c.dx]].filter(([dx, dy]) => roadAt(nx + dx * CELL * 0.5, ny + dy * CELL * 0.5) && roadAt(nx + dx * CELL, ny + dy * CELL));
        const pick = opts.length ? (Math.random() < 0.6 && opts.some((o) => o[0] === c.dx && o[1] === c.dy) ? [c.dx, c.dy] : pickA(opts)) : [-c.dx, -c.dy];
        c.dx = pick[0]; c.dy = pick[1];
        c.x = nx - c.dy * 16; c.y = ny + c.dx * 16;
        c.next = { x: nx + c.dx * CELL, y: ny + c.dy * CELL };
      }
      c.a = Math.atan2(c.dy, c.dx);
    }
  }
  function updatePeds(dt) {
    for (const p of peds) {
      if (p.punchT > 0 && !p.crew) p.punchT -= dt;
      if (p.down > 0) { if (p.down < 1e8 && !p.crew) { p.down -= dt; if (p.down <= 0) { p.hp = 60; p.flee = 5; } } continue; }
      if (p.flinch > 0 && !p.crew) p.flinch -= dt;
      if (p.crew) continue;
      if (p.named) { p.idle += dt; p.moving = 0; const d = Math.hypot(player.x - p.x, player.y - p.y); p.face = d < 120 ? Math.atan2(player.y - p.y, player.x - p.x) : Math.sin(p.idle * 0.4) * 1.5; if (!p.flee) continue; }
      if (p.flee > 0) {
        p.flee -= dt;
        const a = Math.atan2(p.y - player.y, p.x - player.x);
        const nx = p.x + Math.cos(a) * 180 * dt, ny = p.y + Math.sin(a) * 180 * dt;
        if (!solidAt(nx, p.y)) p.x = nx; if (!solidAt(p.x, ny)) p.y = ny;
        p.step += dt * 14; p.face = a; p.moving = 1; continue;
      }
      if (!p.blk) { p.moving = 0; continue; }
      const b = p.blk, x0 = b.x + 7, x1 = b.x + b.w - 7, y0 = b.y + 7, y1 = b.y + b.h - 7;
      const onTop = Math.abs(p.y - y0) < 1, onBot = Math.abs(p.y - y1) < 1, onL = Math.abs(p.x - x0) < 1, onR = Math.abs(p.x - x1) < 1;
      let dx = 0, dy = 0;
      if (p.dir > 0) { if (onTop && !onR) dx = 1; else if (onR && !onBot) dy = 1; else if (onBot && !onL) dx = -1; else dy = -1; }
      else { if (onTop && !onL) dx = -1; else if (onL && !onBot) dy = 1; else if (onBot && !onR) dx = 1; else dy = -1; }
      if (!(onTop || onBot || onL || onR)) { p.x = clamp(p.x, x0, x1); p.y = Math.abs(p.y - y0) < Math.abs(p.y - y1) ? y0 : y1; }
      const near = Math.hypot(player.x - p.x, player.y - p.y) < 22 && !player.car;
      const sp = near ? 0 : p.sp;
      p.x = clamp(p.x + dx * sp * dt, x0, x1); p.y = clamp(p.y + dy * sp * dt, y0, y1);
      if (dx || dy) p.face = Math.atan2(dy, dx);
      p.moving = sp ? 1 : 0; p.step += dt * (sp ? 8 : 0);
    }
    if (wanted >= 2 || weapon.drawn) for (const p of peds) if (!p.named && !p.crew && !p.flee && Math.hypot(player.x - p.x, player.y - p.y) < (weapon.drawn ? 120 : 160)) p.flee = 4;
  }

  /* ───────── time ───────── */
  const WEEK_SECONDS = 60;
  let weekT = Number(store.get('glw-weekt')) || 0;
  let blocked = false, lastStateRef = null;
  function updateClock(dt, paused) {
    const g = GL(); if (!g) return;
    const st = g.st();
    blocked = !st.alive || g.decisions() > 0;
    if (!awaiting && !phoneOpen && !sheetOpen() && !g.decisions() && g.sheet()) g.clear();
    const stop = paused || blocked;
    if (!stop) { weekT += dt; if (weekT >= WEEK_SECONDS) { weekT = 0; const r = g.week(); if (r === 'ok' || r === 'year') toast(`New week · ${weekLabel(g.st())}`, 'good'); } }
    $('#glw-clock').classList.toggle('paused', stop);
    $('#glw-clock .bar span').style.width = (weekT / WEEK_SECONDS) * 100 + '%';
    $('#glw-clock .s').textContent = blocked ? 'Paused · decision waiting' : phoneOpen ? 'Paused · on your phone' : paused ? 'Paused' : `${timeOfDay()} · next week in ${Math.ceil(WEEK_SECONDS - weekT)}s`;
    $('#glw-decide').style.display = blocked && st.alive && !phoneOpen ? 'flex' : 'none';
    $('#glw-phonebtn').classList.toggle('alert', blocked);
    if (st !== lastStateRef) { lastStateRef = st; renderId(st); syncNamed(); recolorTurf(); syncCrewDeaths(); }
  }
  // people the engine says are dead or gone don't stand on the corner
  function syncCrewDeaths() {
    const st = state(); if (!st) return;
    for (const cr of crews) for (const m of cr.members) if (m.person && st.people[m.person] && st.people[m.person].status !== 'active' && !m.dead) { m.dead = true; m.down = 1e9; dropTag(m); }
  }
  function timeOfDay() {
    const h = (7 + (weekT / WEEK_SECONDS) * 24) % 24;
    const hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 15) * 15;
    return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}`;
  }
  function weekLabel(st) { const c = window.__GL ? window.__GL.ae(st) : { week: 1, year: 0 }; const mo = window.GLV9 ? window.GLV9.monthOfWeek(c.week).name : ''; return `Week ${c.week} · ${mo} ${c.year}`; }
  let curDistrict = null;
  function renderId(st) {
    $('#glw-id .n').textContent = st.name;
    const o = st.gang && st.gang.org && st.orgs[st.gang.org];
    $('#glw-id .m').textContent = `Age ${st.age} · ${o ? o.short : 'Independent'}`;
    $('#glw-id .c').textContent = money(st.cash);
  }
  function renderDistrict() {
    const d = districtAt(player.x, player.y); const id = d ? d.id : null;
    if (id === curDistrict) return; curDistrict = id;
    const el = $('#glw-id .d');
    if (!d) { el.innerHTML = ''; return; }
    const c = controller(d.id);
    el.innerHTML = '<i></i><span></span>';
    el.querySelector('i').style.background = c ? c.color : '#9aa7b4';
    el.querySelector('span').textContent = `${d.name} · ${c ? `${c.name} ${c.pct}%` : 'Contested'}`;
    toast(`${d.name}${c ? ` · ${c.name} turf` : ' · nobody runs it'}`);
  }
  function recolorTurf() {
    const base0 = new T.Color('#c4c8cb');
    blocks.forEach((b, k) => { const c = controller(b.d); tmpC.copy(base0); if (c) tmpC.lerp(new T.Color(c.color), 0.18); walkMesh.setColorAt(k, tmpC); });
    walkMesh.instanceColor.needsUpdate = true;
  }

  /* ───────── minimap + city map ───────── */
  const mini = $('#glw-mini canvas'), mg = mini.getContext('2d');
  function drawMapTo(g, w, h, big, dpr = 1) {
    const k = Math.min(w / DATA.w, h / DATA.h);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#123a59'; g.fillRect(0, 0, w, h);
    g.save(); g.translate((w - DATA.w * k) / 2, (h - DATA.h * k) / 2);
    for (const d of districts) {
      const c = controller(d.id);
      g.fillStyle = c ? c.color : '#9aa7b4'; g.globalAlpha = c ? 0.5 : 0.3;
      g.beginPath(); d.shape.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); g.closePath(); g.fill();
      g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = big ? 2 : 1; g.stroke();
      if (big) { g.fillStyle = '#fff'; g.font = `700 ${Math.max(11, k * 9)}px sans-serif`; g.textAlign = 'center'; g.fillText(d.name, d.label[0] * k, d.label[1] * k); }
    }
    if (gps && gps.pts) { g.strokeStyle = '#ffd166'; g.lineWidth = big ? 4 : 2.5; g.lineJoin = 'round'; g.beginPath(); gps.pts.forEach(([x, y], i) => (i ? g.lineTo((x / S) * k, (y / S) * k) : g.moveTo((x / S) * k, (y / S) * k))); g.stroke(); }
    for (const p of PLACES) {
      const opp = p.org && p.org !== myOrg();
      g.fillStyle = opp ? '#ff3b3b' : p.color; g.beginPath(); g.arc((p.x / S) * k, (p.y / S) * k, big ? (opp ? 8 : 6) : (opp ? 3.4 : 2.4), 0, 7); g.fill();
      if (opp) { g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); }
      if (big) { g.font = `${Math.max(12, k * 8)}px serif`; g.textAlign = 'center'; g.fillText(p.ic, (p.x / S) * k, (p.y / S) * k - 12); }
    }
    for (const c of cars) if (c.kind === 'cop') { g.fillStyle = Math.floor(sirenT * 4) % 2 ? '#ff3b3b' : '#3b7bff'; g.beginPath(); g.arc((c.x / S) * k, (c.y / S) * k, big ? 5 : 2.5, 0, 7); g.fill(); }
    g.save(); g.translate((player.x / S) * k, (player.y / S) * k); g.rotate(look.yaw + (player.car && carView === 'cockpit' ? look.carLook : 0));
    g.fillStyle = '#fff'; g.strokeStyle = '#1769e0'; g.lineWidth = big ? 2.5 : 1.5;
    const r = big ? 9 : 4.5; g.beginPath(); g.moveTo(r, 0); g.lineTo(-r * 0.7, -r * 0.7); g.lineTo(-r * 0.3, 0); g.lineTo(-r * 0.7, r * 0.7); g.closePath(); g.fill(); g.stroke();
    g.restore(); g.restore();
    return { k, ox: (w - DATA.w * k) / 2, oy: (h - DATA.h * k) / 2 };
  }
  const mapEl = $('#glw-map'), bigc = $('#glw-map canvas');
  let mapOpen = false, mapXf = null;
  function toggleMap() {
    mapOpen = !mapOpen; mapEl.style.display = mapOpen ? 'flex' : 'none';
    if (mapOpen) {
      freeUI();
      const w = Math.min(innerWidth - 32, 720), h = Math.min(innerHeight - 150, 840), dpr = Math.min(devicePixelRatio || 1, 2);
      bigc.width = w * dpr; bigc.height = h * dpr; bigc.style.width = w + 'px'; bigc.style.height = h + 'px';
      mapXf = drawMapTo(bigc.getContext('2d'), w, h, true, dpr);
      const row = $('#glw-map .opps'); row.innerHTML = '';
      for (const cr of crews) { if (isMine(cr)) continue; const o = orgOf(cr.org); if (!o) continue; const b = document.createElement('button'); b.textContent = `🎯 ${o.short}`; b.style.background = o.color; b.style.color = '#111'; b.onclick = () => { setRoute(cr.place.x, cr.place.y, `${o.short}'s block`); toggleMap(); }; row.appendChild(b); }
    }
  }
  bigc.addEventListener('click', (e) => {
    const r = bigc.getBoundingClientRect();
    const mx = ((e.clientX - r.left - mapXf.ox) / mapXf.k) * S, my = ((e.clientY - r.top - mapXf.oy) / mapXf.k) * S;
    let best = null, bd = 900 ** 2;
    for (const p of PLACES) { const d = (p.x - mx) ** 2 + (p.y - my) ** 2; if (d < bd) { bd = d; best = p; } }
    if (best) setRoute(best.x, best.y, best.name); else setRoute(mx, my, 'Marked spot');
    toggleMap();
  });
  $('#glw-map .close').addEventListener('click', toggleMap);

  /* ───────── render ───────── */
  const camTarget = new T.Vector3(), camPos = new T.Vector3();
  let crumbsT = 0;
  function render(dt) {
    sirenT += dt;
    const t = weekT / WEEK_SECONDS;
    const sunAng = (t * 24 + 1) / 24 * Math.PI * 2;
    const sunY = Math.sin(sunAng);
    const night = clamp((0.12 - sunY) * 3.2, 0, 1), dusk = clamp(1 - Math.abs(sunY) * 5, 0, 1) * (1 - night * 0.5);
    nightU.value = night;
    tmpC.copy(SKY_DAY).lerp(SKY_DUSK, dusk * 0.7).lerp(SKY_NIGHT, night);
    scene.background.copy(tmpC); scene.fog.color.copy(tmpC);
    skyU.bottom.value.copy(tmpC); skyU.top.value.set('#3f7fc4').lerp(new T.Color('#c46a4a'), dusk * 0.5).lerp(new T.Color('#02060d'), night);
    hemi.intensity = lerp(1.5, 0.3, night); sun.intensity = lerp(2.4, 0.0, night);
    sun.color.set(dusk > 0.3 ? '#ffb97a' : '#fff3dc');
    lampGlow.color.set(night > 0.3 ? '#ffe2a0' : '#8b8f93');
    lampPool.opacity = night * 0.35;
    renderer.toneMappingExposure = lerp(1.05, 1.35, night);
    const px = player.x * M, pz = player.y * M;
    sun.position.set(px + Math.cos(sunAng) * 80, 30 + Math.max(0.15, sunY) * 120, pz + 40); sun.target.position.set(px, 0, pz);
    sky.position.set(px, 0, pz);
    // camera
    const inCar = !!player.car;
    if (inCar && carView === 'chase') {
      const c = player.car, dist = 9 + Math.abs(c.v) / 120, pitch = 0.22 + Math.max(0, look.pitch) * 0.6;
      const yaw = look.yaw + look.carLook;
      camPos.set(px - Math.cos(yaw) * Math.cos(pitch) * dist, 1.6 + Math.sin(pitch) * dist + 0.8, pz - Math.sin(yaw) * Math.cos(pitch) * dist);
      for (let k = 1; k <= 8; k++) { const f = k / 8; if (wallAt((px + (camPos.x - px) * f) / M, (pz + (camPos.z - pz) * f) / M)) { const ff = Math.max(0.25, f - 0.12); camPos.x = px + (camPos.x - px) * ff; camPos.z = pz + (camPos.z - pz) * ff; break; } }
      camera.position.lerp(camPos, Math.min(1, dt * 8 + (camera.position.distanceTo(camPos) > 40 ? 1 : 0)));
      camTarget.set(px, 1.5, pz); camera.lookAt(camTarget);
    } else {
      const c = player.car;
      const yaw = inCar ? c.a + look.carLook : look.yaw;
      const bob = inCar ? 0 : Math.sin(player.bob) * 0.045 * Math.min(1, player.moving);
      const eye = inCar ? 1.35 : 1.66 + bob + player.jump * 0.5 - (player.down > 0 ? 1.4 : 0);
      if (inCar) camera.position.set(px - Math.cos(c.a) * 0.3 + Math.cos(c.a + Math.PI / 2) * -0.4, eye, pz - Math.sin(c.a) * 0.3 + Math.sin(c.a + Math.PI / 2) * -0.4);
      else camera.position.set(px, eye, pz);
      camTarget.set(camera.position.x + Math.cos(yaw) * Math.cos(look.pitch), camera.position.y + Math.sin(look.pitch), camera.position.z + Math.sin(yaw) * Math.cos(look.pitch));
      camera.lookAt(camTarget);
      if (player.down > 0) camera.rotateZ(0.9);
    }
    if (shake > 0) { shake -= dt; camera.rotateZ((Math.random() - 0.5) * shake * 0.05); camera.rotateX((Math.random() - 0.5) * shake * 0.05); }
    // FOV: aim down sights zooms
    const wantFov = weapon.ads && weapon.drawn && !inCar ? baseFov * 0.62 : inCar && carView === 'chase' ? baseFov * 0.9 + Math.abs(player.car.v) / 60 : baseFov;
    camera.fov = lerp(camera.fov, wantFov, Math.min(1, dt * 12)); camera.updateProjectionMatrix();
    vmCam.aspect = camera.aspect; vmCam.fov = weapon.ads ? 50 : 60; vmCam.updateProjectionMatrix();
    // viewmodel
    const fp = !inCar || carView === 'cockpit';
    gunVM.visible = fp && !inCar && weapon.drawn && player.down <= 0;
    fistsVM.visible = fp && !inCar && !weapon.drawn && player.down <= 0;
    wheelVM.visible = inCar && carView === 'cockpit';
    if (gunVM.visible) {
      weapon.recoil = Math.max(0, weapon.recoil - dt * 9); weapon.kick = Math.max(0, weapon.kick - dt * 6);
      const ads = weapon.ads ? 1 : 0;
      const sway = Math.sin(player.bob) * 0.012 * Math.min(1, player.moving) * (1 - ads * 0.8), swayY = Math.abs(Math.cos(player.bob)) * 0.01 * Math.min(1, player.moving);
      const rl = weapon.reloadT > 0 ? Math.sin((1 - weapon.reloadT / 1.4) * Math.PI) : 0;
      const sw = weapon.swap > 0 ? weapon.swap / 0.35 : 0;
      gunVM.position.set(lerp(0.15, 0, ads) + sway, lerp(-0.15, -0.093, ads) - swayY - rl * 0.18 - sw * 0.3 - weapon.kick * 0.01, lerp(-0.36, -0.28, ads) + weapon.recoil * 0.05);
      gunVM.rotation.set(weapon.recoil * 0.22 + rl * 0.6, lerp(0.04, 0, ads), rl * 0.5);
      gunVM.userData.slide.position.z = -0.06 + weapon.kick * 0.04;
      muzzle.material.opacity = weapon.kick > 0.75 ? 1 : 0; muzzle.rotation.z = Math.random() * 6;
    }
    if (fistsVM.visible) {
      const pt = player.punchT > 0 ? Math.sin((1 - player.punchT / 0.25) * Math.PI) : 0;
      fistsVM.children.forEach((g2, k) => { const s2 = g2.userData.side; const swing = k === 1 ? pt : 0; g2.position.set(-s2 * swing * 0.06, Math.sin(player.bob + k * Math.PI) * 0.02 * Math.min(1, player.moving), -swing * 0.25); });
    }
    if (wheelVM.visible) wheelVM.userData.w.rotation.z = -(player.car.steerVis || 0) * 2.4;
    if (flash.intensity > 0) flash.intensity = Math.max(0, flash.intensity - dt * 400);
    // people
    let hi = 0;
    for (const p of peds) {
      if (hi >= HMAX) break;
      if ((p.x - player.x) ** 2 + (p.y - player.y) ** 2 > 2600 * 2600) continue;
      drawHuman(hi++, p);
      const tag = tags.get(p);
      if (tag) { const d2 = (p.x - player.x) ** 2 + (p.y - player.y) ** 2; tag.position.set(p.x * M, 2.15, p.y * M); tag.visible = p.down <= 0 && d2 < 450 * 450 && d2 > 28 * 28; }
    }
    for (const k in parts) { parts[k].count = hi; parts[k].instanceMatrix.needsUpdate = true; if (parts[k].instanceColor) parts[k].instanceColor.needsUpdate = true; }
    let ci = 0, bi = 0;
    for (const c of cars) {
      if (ci >= CMAX) break;
      if (c === player.car && carView === 'cockpit') continue;
      if ((c.x - player.x) ** 2 + (c.y - player.y) ** 2 > 3600 * 3600) continue;
      drawCar(ci++, c, c.kind === 'cop' && bi < 40 ? bi++ : null);
    }
    carBody.count = carHood.count = carCab.count = ci; carWheel.count = carLight.count = ci * 4; carBar.count = bi;
    for (const m of [carBody, carHood, carCab, carWheel, carLight, carBar]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    const pulse = 1 + Math.sin(sirenT * 3) * 0.06;
    for (const p of PLACES) { p.ring.scale.set(pulse, pulse, pulse); p.ring.rotation.z = sirenT * 0.6; const dn = Math.hypot(p.x - player.x, p.y - player.y); p.beam.visible = dn > 120; p.lab.visible = dn > 160; }
    for (const s2 of fx.sparks.slice()) { s2.t -= dt; s2.v.y -= 9 * dt; s2.m.position.addScaledVector(s2.v, dt); s2.m.material.opacity = Math.max(0, s2.t * 2.5); if (s2.t <= 0) { scene.remove(s2.m); s2.m.material.dispose(); fx.sparks.splice(fx.sparks.indexOf(s2), 1); } }
    for (const tr of fx.tracers.slice()) { tr.t -= dt; tr.m.material.opacity = Math.max(0, tr.t / 0.08); if (tr.t <= 0) { scene.remove(tr.m); tr.m.material.dispose(); fx.tracers.splice(fx.tracers.indexOf(tr), 1); } }
    // GPS: reroute now and then, clear on arrival
    if (gps) {
      crumbsT -= dt;
      if (crumbsT <= 0) { crumbsT = 2.5; if (!job || job.stage !== 'hit') rebuildRoute(); }
      gpsMat.opacity = 0.55 + Math.sin(sirenT * 4) * 0.25;
      if (!job && Math.hypot(gps.tx - player.x, gps.ty - player.y) < 60) { toast(`Arrived: ${gps.label}`); clearRoute(); }
    }
    renderer.clear();
    renderer.render(scene, camera);
    if (fp && (gunVM.visible || fistsVM.visible || wheelVM.visible)) { renderer.clearDepth(); renderer.render(vmScene, vmCam); }
    const hv = $('#glw-hurt'); const o = Number(hv.style.opacity || 0); if (o > 0) hv.style.opacity = Math.max(0, o - dt * 1.4).toFixed(2);
    const dd = $('#glw-dmgdir'); const od = Number(dd.style.opacity || 0); if (od > 0) dd.style.opacity = Math.max(0, od - dt * 1.2).toFixed(2);
    const hp = Math.max(0, player.hp);
    $('#glw-hp span').style.width = hp + '%'; $('#glw-hp').classList.toggle('low', hp < 35);
    // HUD: weapon and crosshair
    const g = carried();
    $('#glw-ammo').style.display = weapon.drawn && !inCar ? 'block' : 'none';
    if (weapon.drawn) $('#glw-ammo').innerHTML = `<b>${weapon.reloadT > 0 ? '··' : weapon.mag}</b><span>/ ${weapon.magSize}</span><em>${g ? (g.kind === 'licensed' ? 'Licensed handgun' : 'Street gun') : ''}</em>`;
    const ch = $('#glw-cross'); ch.style.display = fp && !inCar && !inUI() ? 'block' : 'none'; ch.classList.toggle('ads', weapon.ads && weapon.drawn); ch.classList.toggle('fists', !weapon.drawn);
    $('#glw-draw').innerHTML = weapon.drawn ? '✊<small>Hands</small>' : '🔫<small>Gun</small>';
    $('#glw-draw').style.display = g && !inCar ? 'grid' : 'none';
    $('#glw-fire').innerHTML = weapon.drawn ? 'FIRE' : 'PUNCH';
    for (const id of ['#glw-fire', '#glw-aim', '#glw-reload']) $(id).style.display = inCar ? 'none' : 'grid';
    $('#glw-aim').style.display = !inCar && weapon.drawn ? 'grid' : 'none'; $('#glw-reload').style.display = !inCar && weapon.drawn ? 'grid' : 'none';
    $('#glw-jump').innerHTML = inCar ? '👁<small>View</small>' : '⤒<small>Jump</small>';
  }

  /* ───────── street start: the engine lives 14 → 18, then you're on the block ───────── */
  const menuEl = $('#glw-menu');
  const menuOpen = () => menuEl.style.display === 'flex';
  function streetStart() {
    const G2 = window.__GL, X = window.__GLE;
    const LOYAL = /bellmont|malik|dre|tay|keisha|crew|block|stand|ground|send|go see|yes|accept|join|help|back him|ride/i;
    const AVOID = /leave|quit|walk away|out of the life|snitch|cooperate|tell the police|police|report|switch|rook|royals|pier|move away|turn (him|them) in/i;
    let best = null;
    for (let attempt = 0; attempt < 6; attempt++) {
      let s = G2.Ad();
      let guard = 0;
      const answer = () => {
        while (s.queue.length && guard++ < 4000) {
          const q0 = s.queue[0]; const ev = G2.Od[q0.id];
          if (!ev) { s.queue.shift(); continue; }
          let ch = []; try { ch = ev.choices(s, q0.data) || []; } catch { s.queue.shift(); continue; }
          if (!ch.length) { s.queue.shift(); continue; }
          const score = (c) => (c.disabled ? -99 : 0) + (LOYAL.test(c.label) ? 3 : 0) - (AVOID.test(c.label) ? 6 : 0) + (/bellmont/i.test(c.label) ? 4 : 0);
          let idx = 0, bs = -1e9; ch.forEach((c, i) => { const sc = score(c); if (sc > bs) { bs = sc; idx = i; } });
          try { G2.T$(s, idx); } catch { s.queue.shift(); }
        }
      };
      while (s.age < 18 && guard++ < 4000 && s.alive) {
        answer();
        if (s.age >= 18) break;
        try { G2.Uc(s, window.GLV9.nowAbs(s, G2.ctx)); } catch { if (!s.queue.length) break; }
      }
      answer();
      // if the engine path didn't put him in Bellmont by 18, he asks the way anyone would
      for (let k = 0; k < 14 && s.alive && s.gang.org !== 'bellmont' && !s.gang.org; k++) {
        const it = (G2.routes().orgview(s, 'bellmont').items || []).find((i) => /join/i.test(i.label || ''));
        if (it && !it.disabled && it.run) { try { it.run(s); } catch { /* engine said no */ } }
        answer();
        if (!s.gang.org) { try { G2.Uc(s, window.GLV9.nowAbs(s, G2.ctx)); } catch { /* blocked */ } answer(); }
      }
      const ok = s.alive && s.gang.org === 'bellmont' && !s.jail;
      if (ok) { best = s; break; }
      if (!best || (s.alive && !s.jail)) best = s;
    }
    const s = best;
    // the crew looks after its own: Tay fronts him a street gun, the way the engine records any gun
    const life = X.We(s);
    if (!life.guns.length && s.gang.org === 'bellmont') {
      const gun = { id: `gun${++life.seq}`, kind: 'street', since: X.v(s) };
      life.guns.push(gun); life.carrying = gun.id;
      X.xi(s, 'Got a street gun from the crew.');
      s.journal.push({ age: s.age, text: 'Tay pressed a street gun into my hand on the stoop. "You with us now. Act like it." It is not registered to anyone. Carrying it is a crime if police stop me.' });
    }
    s.queue = s.queue.filter(() => false);
    return s;
  }
  function beginStreetLife() {
    const ld = $('#glw-loading'); ld.style.display = 'flex';
    setTimeout(() => {
      let s = null;
      try { s = streetStart(); } catch (e) { console.error(e); }
      ld.style.display = 'none';
      if (!s) { toast('The engine could not build that life. Try again.', 'bad'); return; }
      const ok = gameAct((mn) => { for (const k of Object.keys(mn)) delete mn[k]; Object.assign(mn, s); return null; }, 'Street start');
      if (!ok) { toast('The engine rejected that life. Try again.', 'bad'); return; }
      menuEl.style.display = 'none';
      store.set('glw-started', '1');
      player.x = yard.x + yard.fx * 30; player.y = yard.y + yard.fy * 30; look.yaw = Math.atan2(-yard.fy, -yard.fx); look.pitch = 0;
      weekT = 0; wanted = 0; job = null; clearRoute(); setObjective(null);
      for (const cr of crews) spawnCrew(cr);
      namedSig = ''; syncNamed();
      const st = state();
      const g = general();
      showSheet('Bellmont, 18', `${st.name} · ${st.gang.org ? st.orgs[st.gang.org].name : 'no crew'}`, '🟣', () => [
        { text: st.journal.slice(-7).map((j) => j.text).filter((t) => !/World news/.test(t)).slice(-4).join(' ') },
        { section: 'Right now' },
        { text: `You're on the block at the Bellmont Houses with the crew.${g ? ` ${g.name} runs things out here.` : ''} Talk to him when you want work. ${carried() ? 'You have a street gun on you. Press Q (or the gun button) to pull it.' : ''}` },
        { label: 'Hit the block', hint: 'Close this and play', go: () => {} },
      ]);
    }, 60);
  }
  $('#glw-menu .street').addEventListener('click', beginStreetLife);
  $('#glw-menu .keep').addEventListener('click', () => { menuEl.style.display = 'none'; store.set('glw-started', '1'); });
  $('#glw-newlife').addEventListener('click', () => { freeUI(); menuEl.style.display = 'flex'; });

  /* ───────── main loop ───────── */
  let last = performance.now(), saveT = 0, spawnT = 0, jobT = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const paused = inUI();
    if (!paused) {
      updatePlayer(dt); updateTraffic(dt); updatePeds(dt); updateCrews(dt); updateCops(dt);
      spawnT -= dt; if (spawnT <= 0) { spawnT = 1; spawnTraffic(); spawnPeds(); }
      jobT -= dt; if (jobT <= 0) { jobT = 0.5; updateJobUI(); }
    }
    updateClock(dt, paused);
    renderDistrict();
    render(paused ? 0 : dt);
    focus = paused || player.down ? null : findFocus();
    const pr = $('#glw-prompt'), ab = $('#glw-act');
    if (focus) { pr.style.display = 'block'; pr.innerHTML = `<kbd>${focus.key}</kbd>`; pr.appendChild(document.createTextNode(focus.label)); ab.textContent = focus.kind === 'place' ? 'Enter' : focus.kind === 'person' ? 'Talk' : focus.kind === 'exit' ? 'Exit car' : 'Car'; ab.classList.add('ready'); }
    else { pr.style.display = 'none'; ab.textContent = player.car ? 'Exit car' : 'Action'; ab.classList.remove('ready'); }
    const stars = $('#glw-stars');
    const sh = [1, 2, 3, 4, 5].map((i) => `<b class="${i <= wanted ? 'on' : ''}">★</b>`).join('');
    if (stars.innerHTML !== sh) stars.innerHTML = sh;
    stars.classList.toggle('flash', wanted > 0 && wantedClock > 0);
    drawMapTo(mg, mini.width, mini.height, false);
    $('#glw-click').style.display = !locked && !mobile && !lockFailed && !inUI() ? 'flex' : 'none';
    saveT += dt;
    if (saveT > 3) { saveT = 0; store.set('glw-pos', JSON.stringify({ x: Math.round(player.x), y: Math.round(player.y) })); store.set('glw-weekt', String(Math.round(weekT))); }
    requestAnimationFrame(loop);
  }
  function sizeMini() { const r = $('#glw-mini').getBoundingClientRect(); const d = Math.min(devicePixelRatio || 1, 2); mini.width = Math.round(r.width * d); mini.height = Math.round(r.height * d); }
  addEventListener('resize', sizeMini);

  function boot() {
    if (!window.__GLW || !window.__GLE) { setTimeout(boot, 50); return; }
    $('#phone-screen').appendChild(document.getElementById('root'));
    sizeMini();
    const st = state();
    renderId(st); syncNamed(); recolorTurf();
    for (const cr of crews) spawnCrew(cr);
    look.yaw = player.face;
    // first visit (or a 14-year-old save): offer the street start
    if (!store.get('glw-started') || (st.age < 18 && !st.gang.org)) menuEl.style.display = 'flex';
    $('#glw-menu .keepinfo').textContent = `${st.name}, ${st.age}${st.gang.org ? ' · ' + st.orgs[st.gang.org].short : ''} · ${money(st.cash)}`;
    requestAnimationFrame((t) => { last = t; loop(t); });
    window.GLW = { player, look, weapon, cars, peds, crews, PLACES, renderer, openPhone, closePhone, addWanted, state, fire, toggleDraw, startJob, beginStreetLife, setRoute, get job() { return job; }, get gps() { return gps; }, teleport: (id) => { const p = placeById[id]; if (p) { player.x = p.x; player.y = p.y + 24 * p.fy; } }, setWeekT: (v) => { weekT = v; } };
  }
  boot();
})();
