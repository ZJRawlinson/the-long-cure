/* The Long Cure — engine v2. Pure logic, no DOM. Runs in the browser and in Node (tests and balance runs).
   New in v2: storage caps, staff and jobs, production chains, crafted resources with learning curves, hidden discoveries
   with hints and chance discoveries, and clinical trials driven by enrolment and statistical power instead of timers. */
(function (root) {
  'use strict';
  var D = root.GameData;
  if (!D && typeof require === 'function') {
    require('./data.js'); require('./tech.js'); require('./therapies.js');
    ['a', 'b', 'c', 'd', 'e'].forEach(function (k) {
      try { require('./text_' + k + '.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
    });
    try { require('./balance.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
    D = root.GameData;
  }
  var E = {};
  var SAVE_VERSION = 2;
  E.SAVE_VERSION = SAVE_VERSION;
  E.OFFLINE_CAP = 24 * 3600;
  E.REPUTATION = 0.03;          // coin income bonus per therapy in practice
  E.LOG_MAX = 300;
  E.BASE_HOUSE = 1;             // you start with one assistant's worth of room
  var TR = D.TRIALS;

  // ── indexes
  var idx;
  function reindex() {
    idx = { tech: {}, bld: {}, ther: {}, res: {}, craft: {}, type: {}, job: {}, craftByOut: {} };
    D.TECHS.forEach(function (t) { idx.tech[t.id] = t; });
    D.BUILDINGS.forEach(function (b) { idx.bld[b.id] = b; });
    D.THERAPIES.forEach(function (t) { idx.ther[t.id] = t; });
    D.RES.forEach(function (r) { idx.res[r.id] = r; });
    D.CRAFTS.forEach(function (c) { idx.craft[c.id] = c; idx.craftByOut[c.out] = c; });
    D.TYPES.forEach(function (t) { idx.type[t.id] = t; });
    D.JOBS.forEach(function (j) { idx.job[j.id] = j; });
  }
  reindex();
  E.reindex = reindex;
  E.tech = function (id) { return idx.tech[id]; };
  E.building = function (id) { return idx.bld[id]; };
  E.therapy = function (id) { return idx.ther[id]; };
  E.resource = function (id) { return idx.res[id]; };
  E.job = function (id) { return idx.job[id]; };
  E.craftDef = function (id) { return idx.craft[id]; };
  E.craftFor = function (resId) { return idx.craftByOut[resId]; };
  E.data = D;

  var TX = function () { return D.TEXT || {}; };
  E.techText = function (id) { return (TX().tech || {})[id] || { who: '', text: '' }; };
  E.therapyText = function (id) { return (TX().ther || {})[id] || { text: '' }; };

  // ── state
  E.newState = function (now) {
    var s = { v: SAVE_VERSION, t: now || 0, played: 0, era: 0, res: {}, bld: {}, tech: {}, ther: {}, seen: {}, rev: {},
      made: {}, jobs: {}, vis: {}, pop: 0, popT: 0, log: [], ev: {}, nextEv: 300, seed: ((now || 1) >>> 0) || 1, clicks: 0,
      won: false, wonAt: 0, startedAt: now || 0 };
    D.RES.forEach(function (r) { s.res[r.id] = 0; });
    E.log(s, 'era', D.ERAS[0].intro);
    return s;
  };
  E.serialize = function (s) { var o = {}; for (var k in s) if (k.charAt(0) !== '_') o[k] = s[k]; return JSON.stringify(o); };
  E.deserialize = function (str) {
    var s = JSON.parse(str);
    if (!s || typeof s !== 'object' || !s.res || typeof s.res !== 'object') throw new Error('not a save');
    var f = E.newState(s.t); f.log = [];
    for (var k in s) f[k] = s[k];
    if (!s.vis || typeof s.vis !== 'object') { // saves from before first-sight rules: keep what the player has already seen
      s.vis = {};
      for (var vb in s.seen || {}) if (/^[bct]\./.test(vb)) s.vis[vb] = 1;
      for (var vt in s.tech || {}) s.vis['t.' + vt] = 1;
      f.vis = s.vis;
    }
    ['res', 'bld', 'tech', 'ther', 'seen', 'rev', 'made', 'jobs', 'ev', 'vis'].forEach(function (g) { if (!f[g] || typeof f[g] !== 'object' || Array.isArray(f[g])) f[g] = {}; });
    if (!Array.isArray(f.log)) f.log = [];
    D.RES.forEach(function (r) { if (typeof f.res[r.id] !== 'number' || !isFinite(f.res[r.id]) || f.res[r.id] < 0) f.res[r.id] = 0; });
    for (var r in f.res) if (!idx.res[r]) delete f.res[r];
    ['tech', 'bld', 'ther', 'job'].forEach(function (g) { var store = g === 'job' ? f.jobs : f[g], map = idx[g]; for (var id in store) if (!map[id]) delete store[id]; });
    for (var b in f.bld) if (!(f.bld[b] >= 0)) f.bld[b] = 0; else f.bld[b] = Math.floor(f.bld[b]);
    for (var j in f.jobs) if (!(f.jobs[j] >= 0)) f.jobs[j] = 0; else f.jobs[j] = Math.floor(f.jobs[j]);
    if (!(f.era >= 0 && f.era < D.ERAS.length)) f.era = Math.max(0, Math.min(D.ERAS.length - 1, Math.floor(f.era) || 0));
    if ((s.v || 1) < 2) migrate1(f);
    if (!(f.pop >= 0)) f.pop = 0;
    for (var h in f.ther) {
      var st = f.ther[h];
      if (!st || typeof st !== 'object') { delete f.ther[h]; continue; }
      if (st.st !== 0 && st.st !== 1 && st.st !== 2) st.st = 0;
      st.ph = Math.max(0, Math.floor(st.ph || 0)); st.fails = st.fails || 0; st.got = st.got || 0; st.n = st.n || 0;
      if (typeof st.eu !== 'number') st.eu = estErr(f, h);
    }
    trimJobs(f);
    f.v = SAVE_VERSION;
    dirty(f);
    return f;
  };
  function migrate1(f) { // v1 saves: timed trials become idle at their current phase; staff start from scratch
    for (var id in f.ther) {
      var st = f.ther[id];
      f.ther[id] = { ph: st.ph || 0, st: st.st === 2 ? 2 : 0, fails: st.fails || 0, got: 0, n: 0, eu: estErr(f, id), sz: 1 };
    }
    f.pop = 0; f.jobs = {}; f.made = {}; f.rev = {};
    for (var t in f.tech) f.rev[t] = 1;
    E.log(f, 'era', 'This save comes from an earlier version. Your discoveries and therapies are kept; staff, storage and trials now work differently.');
  }
  function rnd(s) { // mulberry32; state lives in the save, so outcomes are reproducible
    s.seed = (s.seed + 0x6D2B79F5) >>> 0;
    var t = s.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  E.log = function (s, kind, text, year) {
    s.log.push({ y: year || E.year(s), k: kind, t: text });
    if (s.log.length > E.LOG_MAX) s.log.splice(0, s.log.length - E.LOG_MAX);
  };
  function dirty(s) { s._m = null; s._c = null; }
  E.dirty = dirty;

  E.approvedCount = function (s) { var n = 0; for (var id in s.ther) if (s.ther[id].st === 2) n++; return n; };
  E.year = function (s) {
    var y = 1543, id;
    if (!s || !s.tech) return y;
    for (id in s.tech) if (idx.tech[id] && idx.tech[id].year > y) y = idx.tech[id].year;
    for (id in s.ther) if (s.ther[id].st === 2 && idx.ther[id] && idx.ther[id].year > y) y = idx.ther[id].year;
    return y;
  };

  // ── modifiers from technologies and buildings
  E.mods = function (s) {
    if (s._m) return s._m;
    var m = { b: {}, j: {}, jin: {}, r: {}, cap: {}, craft: {}, jb: {}, click: 1, clickKn: 0, pop: 1, house: 1,
      sigma: 1, enrol: 1, nmult: 1, slots: 1, auto: false, p1: 0, bio: false };
    function mul(o, k, v) { o[k] = (o[k] || 1) * v; }
    for (var id in s.tech) {
      var t = idx.tech[id]; if (!t) continue;
      for (var i = 0; i < t.fx.length; i++) {
        var f = t.fx[i], k = f[0];
        if (k === 'b') mul(m.b, f[1], f[2]);
        else if (k === 'j') mul(m.j, f[1], f[2]);
        else if (k === 'jin') { m.jin[f[1]] = m.jin[f[1]] || {}; mul(m.jin[f[1]], f[2], f[3]); }
        else if (k === 'r') mul(m.r, f[1], f[2]);
        else if (k === 'cap') mul(m.cap, f[1], f[2]);
        else if (k === 'capAll') m.capAll = (m.capAll || 1) * f[1];
        else if (k === 'craft') mul(m.craft, f[1], f[2]);
        else if (k === 'click') m.click *= f[1];
        else if (k === 'clickKn') m.clickKn += f[1];
        else if (k === 'pop') m.pop *= f[1];
        else if (k === 'house') m.house *= f[1];
        else if (k === 'sigma') m.sigma *= f[1];
        else if (k === 'enrol') m.enrol *= f[1];
        else if (k === 'nmult') m.nmult *= f[1];
        else if (k === 'slot') m.slots += f[1];
        else if (k === 'auto') m.auto = true;
        else if (k === 'p1') m.p1 += f[1];
        else if (k === 'bio') m.bio = true;
      }
    }
    for (var bid in s.bld) {
      var b = idx.bld[bid], n = s.bld[bid]; if (!b || !n || !b.boost) continue;
      for (var jid in b.boost) m.jb[jid] = (m.jb[jid] || 1) + n * b.boost[jid];
    }
    m.r.coin = (m.r.coin || 1) * (1 + E.REPUTATION * E.approvedCount(s));
    s._m = m;
    return m;
  };

  // ── storage and staff
  E.caps = function (s) {
    if (s._c) return s._c;
    var m = E.mods(s), c = {};
    D.RES.forEach(function (r) { c[r.id] = r.cap == null ? Infinity : r.cap; });
    for (var bid in s.bld) {
      var b = idx.bld[bid], n = s.bld[bid]; if (!b || !n || !b.cap) continue;
      for (var r in b.cap) if (c[r] !== Infinity) c[r] += n * b.cap[r];
    }
    for (var r2 in m.cap) if (c[r2] !== Infinity) c[r2] *= m.cap[r2];
    if (m.capAll) for (var r3 in c) if (c[r3] !== Infinity) c[r3] *= m.capAll;
    s._c = c;
    return c;
  };
  E.housing = function (s) {
    var h = E.BASE_HOUSE;
    for (var bid in s.bld) { var b = idx.bld[bid]; if (b && b.house) h += s.bld[bid] * b.house; }
    return Math.floor(h * E.mods(s).house);
  };
  E.employed = function (s) { var n = 0; for (var j in s.jobs) n += s.jobs[j]; return n; };
  E.idle = function (s) { return Math.max(0, Math.floor(s.pop) - E.employed(s)); };
  function trimJobs(s) { // never more workers than staff (e.g. after a load)
    var over = E.employed(s) - Math.floor(s.pop);
    for (var i = D.JOBS.length - 1; i >= 0 && over > 0; i--) {
      var id = D.JOBS[i].id, k = Math.min(over, s.jobs[id] || 0);
      if (k) { s.jobs[id] -= k; over -= k; }
    }
  }
  E.jobVisible = function (s, j) { return !j.req || !!s.tech[j.req]; };
  E.assign = function (s, id, delta) {
    var j = idx.job[id]; if (!j || !E.jobVisible(s, j)) return 0;
    var cur = s.jobs[id] || 0, d = delta > 0 ? Math.min(delta, E.idle(s)) : Math.max(delta, -cur);
    s.jobs[id] = cur + d;
    return d;
  };

  // ── crafted resources: learning curve
  E.learnFactor = function (s, c) {
    var L = c.learn; if (!L) return 1;
    return Math.max(L.floor, Math.pow(1 + (s.made[c.id] || 0) / L.k, -L.b));
  };
  E.craftCost = function (s, c) {
    var f = E.learnFactor(s, c) * (E.mods(s).craft[c.id] || 1), o = {};
    for (var r in c.cost) o[r] = c.cost[r] * f;
    return o;
  };
  E.craftUnlocked = function (s, c) { return !c.req || !!s.tech[c.req]; };
  E.craftVisible = function (s, c) {
    if (!E.craftUnlocked(s, c)) return false;
    return (s.made[c.id] || 0) > 0 || gate(s, 'c.' + c.id, E.craftCost(s, c));
  };
  E.craft = function (s, id, times) {
    var c = idx.craft[id]; if (!c || !E.craftVisible(s, c)) return 0;
    var done = 0; times = times || 1;
    while (done < times) {
      var cost = E.craftCost(s, c); if (!E.canAfford(s, cost)) break;
      pay(s, cost); s.res[c.out] += 1; s.made[id] = (s.made[id] || 0) + 1; s.seen[c.out] = 1; done++;
    }
    return done;
  };

  /* ── production. Producers first, then converters in definition order; a converter runs at the fraction of capacity
     its scarcest input allows. dt > 0 lets the tick use stock on hand; dt = 0 gives a steady-state display rate. */
  function outMult(m, kind, id, r) {
    return (kind === 'j' ? (m.j[id] || 1) * (m.jb[id] || 1) : (m.b[id] || 1)) * (m.r[r] || 1);
  }
  E.flows = function (s, dt) {
    var m = E.mods(s), net = {}, eff = {}, crafts = {}, i, r, n, units = [];
    D.RES.forEach(function (x) { net[x.id] = 0; });
    for (i = 0; i < D.BUILDINGS.length; i++) { var b = D.BUILDINGS[i]; n = s.bld[b.id] || 0; if (n && (b.out || b['in'])) units.push({ k: 'b', d: b, n: n }); }
    for (i = 0; i < D.JOBS.length; i++) { var j = D.JOBS[i]; n = s.jobs[j.id] || 0; if (n) units.push({ k: 'j', d: j, n: n }); }
    function inputs(u) {
      var o = {}, d = u.d, x;
      for (x in (d['in'] || {})) o[x] = d['in'][x] * u.n * (u.k === 'j' && m.jin[d.id] && m.jin[d.id][x] ? m.jin[d.id][x] : 1);
      if (d.craft) {
        var c = idx.craft[d.craft], rate = d.rate * u.n * (m.j[d.id] || 1) * (m.jb[d.id] || 1), cc = E.craftCost(s, c);
        for (x in cc) o[x] = (o[x] || 0) + cc[x] * rate;
        u.crate = rate;
      }
      return o;
    }
    // producers (no inputs)
    units.forEach(function (u) {
      u.inp = inputs(u);
      u.conv = Object.keys(u.inp).some(function (x) { return u.inp[x] > 0; });
      if (u.conv) return;
      for (r in (u.d.out || {})) net[r] += u.n * u.d.out[r] * outMult(m, u.k, u.d.id, r);
      eff[u.k + ':' + u.d.id] = 1;
    });
    units.forEach(function (u) {
      if (!u.conv) return;
      var e = 1, x;
      for (x in u.inp) {
        var need = u.inp[x]; if (!(need > 0)) continue;
        var avail = dt > 0 ? s.res[x] / dt + net[x] : (s.res[x] > need ? need : net[x]);
        e = Math.min(e, Math.max(0, avail) / need);
      }
      e = Math.max(0, Math.min(1, e));
      for (x in u.inp) net[x] -= u.inp[x] * e;
      for (r in (u.d.out || {})) net[r] += u.n * u.d.out[r] * e * outMult(m, u.k, u.d.id, r);
      if (u.d.craft) { var c = idx.craft[u.d.craft]; net[c.out] += u.crate * e; crafts[c.id] = (crafts[c.id] || 0) + u.crate * e; }
      eff[u.k + ':' + u.d.id] = e;
    });
    return { net: net, eff: eff, crafts: crafts };
  };
  E.rates = function (s, dt) { return E.flows(s, dt).net; };

  // ── costs
  function round2(x) { if (x <= 0) return 0; var p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; }
  function round3(x) { var p = Math.pow(10, Math.floor(Math.log10(x)) - 2); return Math.round(x / p) * p; }
  E.canAfford = function (s, cost) { for (var r in cost) if ((s.res[r] || 0) < cost[r] - 1e-9) return false; return true; };
  function pay(s, cost) { for (var r in cost) s.res[r] = Math.max(0, s.res[r] - cost[r]); }
  var bal = null;
  E.applyBalance = function (b) { bal = b; };
  E.balance = function () { return bal; };
  function eraFactor(kind, era) { return bal && bal[kind] && bal[kind][era] != null ? bal[kind][era] : 1; }
  E.techCost = function (t) { // knowledge scales with bal.tech; materials with bal.mat (falls back to bal.tech)
    var f = eraFactor('tech', t.era), fm = bal && bal.mat ? eraFactor('mat', t.era) : f, c = {}, r;
    if (t.cost) { for (r in t.cost) c[r] = t.cost[r] <= 20 ? t.cost[r] : round2(t.cost[r] * f); return c; }
    if (t.w > 0) c.knowledge = round2(t.w * D.ERA_SCALE[t.era] * f);
    for (r in t.x) { var v = t.x[r] * fm; c[r] = v < 20 ? Math.max(1, Math.round(v)) : round2(v); }
    return c;
  };
  E.buildingCost = function (s, b) {
    var n = s.bld[b.id] || 0, c = {}, f = Math.pow(b.ratio, n), g = eraFactor('bld', b.era);
    for (var r in b.cost) { var v = b.cost[r] * f * (r === 'coin' || r === 'knowledge' ? g : 1); c[r] = v < 1000 ? Math.ceil(v - 1e-9) : round3(v); }
    return c;
  };
  /* Cost breakdown for display: which resources are short, and which exceed storage (cannot be afforded until storage grows). */
  E.costParts = function (s, cost) {
    var caps = E.caps(s), out = [];
    for (var r in cost) out.push({ r: r, need: cost[r], have: s.res[r] || 0, short: (s.res[r] || 0) < cost[r] - 1e-9, overCap: cost[r] > caps[r] + 1e-9 });
    return out;
  };

  // ── discovery
  function condMet(s, c) {
    if (!c) return true;
    var k;
    if (c.res) for (k in c.res) if ((s.res[k] || 0) < c.res[k]) return false;
    if (c.made) for (k in c.made) if ((s.made[k] || 0) < c.made[k]) return false;
    if (c.bld) for (k in c.bld) if ((s.bld[k] || 0) < c.bld[k]) return false;
    if (c.job) for (k in c.job) if ((s.jobs[k] || 0) < c.job[k]) return false;
    if (c.appr && E.approvedCount(s) < c.appr) return false;
    return true;
  }
  function prereqs(s, t) {
    if (t.era > s.era) return false;
    for (var i = 0; i < t.req.length; i++) if (!s.tech[t.req[i]]) return false;
    return true;
  }
  E.revealed = function (s, t) {
    if (!t.rv || s.rev[t.id]) return true;
    if (condMet(s, t.rv)) { s.rev[t.id] = 1; return true; }
    return false;
  };
  /* 'owned' | 'open' (can be researched) | 'rumour' (shown as ??? with a hint) | 'hidden' */
  E.techState = function (s, t) {
    if (s.tech[t.id]) return 'owned';
    if (!prereqs(s, t)) return 'hidden';
    if (E.revealed(s, t)) return t.auto ? 'hidden' : (gate(s, 't.' + t.id, E.techCost(t)) ? 'open' : 'hidden');
    return t.hint ? 'rumour' : 'hidden';
  };
  E.techVisible = function (s, t) { return E.techState(s, t) === 'open'; };
  E.availableTechs = function (s) { return D.TECHS.filter(function (t) { return E.techState(s, t) === 'open'; }); };
  E.rumours = function (s) { return D.TECHS.filter(function (t) { return E.techState(s, t) === 'rumour'; }); };
  E.techBlocked = function (s, t) {
    if (t.needApproved && E.approvedCount(s) < t.needApproved) return 'Needs ' + t.needApproved + ' therapies in practice (you have ' + E.approvedCount(s) + ')';
    if (t.needAll) {
      var sv = E.survival(s), low = [];
      D.TYPES.forEach(function (ty) { if (sv.by[ty.id] < t.needAll) low.push(ty.name); });
      if (low.length) return 'Every tumour group must reach ' + Math.round(t.needAll * 100) + '%. Still short: ' + low.join(', ');
    }
    return '';
  };
  function acquire(s, t) {
    s.tech[t.id] = 1; s.rev[t.id] = 1; dirty(s);
    var tx = E.techText(t.id);
    E.log(s, t.big || t.auto ? 'big' : 'tech', (t.auto ? 'Discovery: ' : '') + t.name + (tx.who ? ' — ' + tx.who : '') + (tx.text ? '. ' + tx.text : '.'), t.year);
    if (t.opens != null && t.opens > s.era) { s.era = t.opens; E.log(s, 'era', D.ERAS[s.era].name + ' (' + D.ERAS[s.era].span + '). ' + D.ERAS[s.era].intro, t.year); }
    if (t.win && !s.won) { s.won = true; s.wonAt = s.played; }
    if (t.auto) (s._found = s._found || []).push(t.id);
  }
  E.buyTech = function (s, id) {
    var t = idx.tech[id]; if (!t || E.techState(s, t) !== 'open' || E.techBlocked(s, t)) return false;
    var c = E.techCost(t); if (!E.canAfford(s, c)) return false;
    pay(s, c); acquire(s, t); return true;
  };
  /* Chance discoveries: free, the moment their conditions hold. Returns the ids found (the UI announces them). */
  E.checkDiscoveries = function (s) {
    var found = [];
    for (var i = 0; i < D.TECHS.length; i++) {
      var t = D.TECHS[i];
      if (!t.auto || s.tech[t.id] || !prereqs(s, t) || !E.revealed(s, t) || E.techBlocked(s, t)) continue;
      acquire(s, t); found.push(t.id);
    }
    return found;
  };
  E.takeFound = function (s) { var f = s._found || []; s._found = []; return f; };

  /* First sight: a building, craft or technology appears only once the player holds at least GATE of each part of its cost
     (of whatever storage can hold, for parts larger than storage). Once seen it stays visible. Tools set E.noGate. */
  E.GATE = 0.5;
  E.noGate = false;
  function gate(s, key, cost) {
    if (E.noGate || s.vis[key]) return true;
    var caps = E.caps(s);
    for (var r in cost) { var need = Math.min(cost[r], caps[r]); if ((s.res[r] || 0) < E.GATE * need - 1e-9) return false; }
    s.vis[key] = 1;
    return true;
  }
  E.gate = gate;
  E.buildingUnlocked = function (s, b) { return !b.req || !!s.tech[b.req]; };
  E.buildingVisible = function (s, b) {
    if (!E.buildingUnlocked(s, b)) return false;
    return (s.bld[b.id] || 0) > 0 || gate(s, 'b.' + b.id, E.buildingCost(s, b));
  };
  E.therapyVisible = function (s, h) { return !h.req || !!s.tech[h.req]; };
  E.resVisible = function (s, id) { return !!s.seen[id] || s.res[id] > 0; };

  // ── actions
  E.observe = function (s) {
    var m = E.mods(s), caps = E.caps(s);
    s.res.notes = Math.min(caps.notes, s.res.notes + m.click); s.clicks++; s.seen.notes = 1;
    if (m.clickKn > 0) s.res.knowledge = Math.min(caps.knowledge, s.res.knowledge + m.clickKn * Math.max(1, E.rates(s, 0).knowledge));
    return m.click;
  };
  E.buyBuilding = function (s, id) {
    var b = idx.bld[id]; if (!b || !E.buildingVisible(s, b)) return false;
    var c = E.buildingCost(s, b); if (!E.canAfford(s, c)) return false;
    pay(s, c); s.bld[id] = (s.bld[id] || 0) + 1; dirty(s); return true;
  };

  // ── clinical trials
  function phi(z) { // standard normal CDF (Abramowitz–Stegun 7.1.26)
    var t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  }
  function invPhi(p) { var lo = -8, hi = 8; for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (phi(mid) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; }
  E.phi = phi;
  E.power = function (d, nStat, sigma) { return phi(d * Math.sqrt(Math.max(0, nStat)) / (2 * sigma) - 1.959964); };
  E.design = function (s) { // the best design the player's technologies allow, for display
    var m = E.mods(s), sg = 2 * m.sigma, name = 'Anecdote';
    if (s.tech.lind) name = 'Comparison of treated with untreated';
    if (s.tech.fisher) name = 'Designed experiment';
    if (s.tech.rct) name = 'Randomised controlled trial';
    if (s.tech.basket) name = 'Biomarker-driven basket trial';
    if (s.tech.platform_trials) name = 'Adaptive platform trial';
    return { name: name, sigma: sg, enrol: m.enrol, nmult: m.nmult, bio: m.bio };
  };
  /* Each therapy's estimate error is fixed per game (from the save's starting seed), so the sizes shown before the first trial
     are the same ones that will be run, and the true effect is never shown. */
  function estErr(s, id) {
    var h = (s.startedAt >>> 0) ^ 0x9e3779b9;
    for (var i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return (h >>> 0) / 4294967296 * 2 - 1;
  }
  E.trialInfo = function (s, h) {
    var st = s.ther[h.id] || { ph: 0, st: 0, fails: 0, got: 0, n: 0, eu: estErr(s, h.id) };
    var m = E.mods(s), era = h.era, stages = TR.stages(era), ph = Math.min(st.ph, stages - 1), sigma = 2 * m.sigma;
    var bio = h.bio && m.bio, d = (h.d || TR.dEra[era]) * (bio ? 1.6 : 1);
    var noise = 0.5 / (1 + ph + (st.fails || 0)), dEst = Math.max(0.05, d * (1 + noise * (st.eu || 0)));
    var scale = TR.nScale[era] * m.nmult * h.w, isP1 = stages === 3 && ph === 0, sizes = [];
    if (isP1) {
      var n1 = Math.max(3, Math.ceil(TR.phase1N * TR.nScale[era] * h.w));
      sizes.push({ label: 'Dose escalation', n: n1, est: Math.min(0.97, TR.phase1P + m.p1), p: Math.min(0.97, TR.phase1P + m.p1) });
    } else {
      TR.targets.forEach(function (target, i) {
        var nStat = Math.pow(2 * sigma * (invPhi(target) + 1.959964) / dEst, 2), n = Math.max(3, Math.ceil(nStat * scale));
        sizes.push({ label: ['Small', 'Standard', 'Large'][i], n: n, est: target, p: E.power(d, n / scale, sigma) });
      });
    }
    var names = TR.names[stages], coin = TR.perPt[era] * (eraFactor('trial', era)), per = { coin: coin };
    for (var r in (h.pp || {})) per[r] = h.pp[r];
    var setup = { coin: round2(TR.setup[era] * h.w * eraFactor('trial', era)) };
    var sz = st.st === 1 ? null : sizes[Math.min(sizes.length - 1, st.sz != null ? st.sz : 1)];
    return { stages: stages, phase: ph, name: names[ph], isPhase1: isP1, sizes: sizes, perPatient: per, setup: setup,
      enrolRate: TR.enrol[era] * m.enrol * (bio ? 0.35 : 1), status: st.st || 0, got: st.got || 0, n: st.n || 0,
      fails: st.fails || 0, dEst: dEst, bio: bio, design: E.design(s), chosen: sz, pRun: st.st === 1 ? st.p : null };
  };
  E.runningTrials = function (s) { var n = 0; for (var id in s.ther) if (s.ther[id].st === 1) n++; return n; };
  E.startTrial = function (s, id, sizeIdx) {
    var h = idx.ther[id]; if (!h || !E.therapyVisible(s, h)) return false;
    var st = s.ther[id] || (s.ther[id] = { ph: 0, st: 0, fails: 0, got: 0, n: 0, eu: estErr(s, id), sz: 1 });
    if (st.st !== 0) return false;
    if (E.runningTrials(s) >= E.mods(s).slots) return false;
    var info = E.trialInfo(s, h), k = Math.max(0, Math.min(info.sizes.length - 1, sizeIdx == null ? (st.sz != null ? st.sz : 1) : sizeIdx));
    if (!E.canAfford(s, info.setup)) return false;
    pay(s, info.setup);
    st.st = 1; st.got = 0; st.n = info.sizes[k].n; st.p = info.sizes[k].p; st.sz = info.isPhase1 ? st.sz : k;
    return true;
  };
  E.stopTrial = function (s, id) { var st = s.ther[id]; if (!st || st.st !== 1) return false; st.st = 0; st.got = 0; return true; };
  function resolveTrial(s, h, st) {
    var info = E.trialInfo(s, h), tx = E.therapyText(h.id), rate = E.rates(s, 0), caps = E.caps(s);
    var dataGain = Math.min(caps.data - s.res.data, st.n * 0.5); if (dataGain > 0 && s.tech.institutes) s.res.data += dataGain;
    if (rnd(s) < st.p) {
      if (info.phase >= info.stages - 1) {
        st.st = 2; st.got = 0; dirty(s);
        E.log(s, 'approval', h.name + ': now in practice' + (tx.text ? '. ' + tx.text : '.'), h.year);
        return 'approved';
      }
      st.ph = info.phase + 1; st.st = 0; st.got = 0;
      E.log(s, 'trial', h.name + ': ' + info.name + ' succeeded (' + st.n + ' patients).');
      if (E.mods(s).auto) E.startTrial(s, h.id, st.sz);
      return 'advanced';
    }
    st.fails = (st.fails || 0) + 1; st.st = 0; st.got = 0;
    s.res.knowledge = Math.min(caps.knowledge, s.res.knowledge + 60 * Math.max(0, rate.knowledge));
    E.log(s, 'fail', h.name + ': ' + info.name + ' with ' + st.n + ' patients showed no significant benefit. The effect estimate is revised; a negative result is still a result.');
    return 'failed';
  }
  /* Enrolment: running trials draw patients from the pool (shared in proportion to demand) and pay per patient. */
  function advanceTrials(s, dt) {
    var run = [], want = 0, id;
    for (id in s.ther) if (s.ther[id].st === 1) {
      var h = idx.ther[id], info = E.trialInfo(s, h), st = s.ther[id];
      var w = Math.min(info.enrolRate * dt, st.n - st.got);
      for (var r in info.perPatient) { var per = info.perPatient[r]; if (per > 0) w = Math.min(w, s.res[r] / per); }
      if (w > 0) { run.push({ h: h, st: st, w: w, per: info.perPatient }); want += w; }
    }
    if (!run.length) return;
    var f = want > s.res.patients ? s.res.patients / want : 1;
    run.forEach(function (x) {
      var k = x.w * f;
      for (var r in x.per) s.res[r] = Math.max(0, s.res[r] - k * x.per[r]);
      s.res.patients = Math.max(0, s.res.patients - k);
      x.st.got += k;
      if (x.st.got >= x.st.n - 1e-9) resolveTrial(s, x.h, x.st);
    });
  }
  E.trialDraw = function (s) { // patients per second running trials would take if supplies allowed
    var n = 0; for (var id in s.ther) if (s.ther[id].st === 1) n += E.trialInfo(s, idx.ther[id]).enrolRate; return n;
  };

  // ── outcome
  E.survival = function (s) {
    var left = {}, by = {}, tot = 0, wsum = 0;
    D.TYPES.forEach(function (t) { left[t.id] = 1; });
    for (var id in s.ther) {
      if (s.ther[id].st !== 2) continue;
      var h = idx.ther[id]; if (!h) continue;
      for (var k in h.fx) left[k] *= (1 - h.fx[k]);
    }
    D.TYPES.forEach(function (t) { by[t.id] = 1 - left[t.id]; tot += t.w * by[t.id]; wsum += t.w; });
    return { by: by, overall: tot / wsum };
  };

  // ── world events
  function fireEvent(s) {
    var evs = (TX().events || []), pool = [], i;
    for (var back = 0; !pool.length && back <= s.era; back++) for (i = 0; i < evs.length; i++) if (evs[i].era === s.era - back && !s.ev[i]) pool.push(i);
    if (!pool.length) return;
    var pick = pool[Math.floor(rnd(s) * pool.length)], e = evs[pick];
    s.ev[pick] = 1;
    var caps = E.caps(s);
    s.res.knowledge = Math.min(caps.knowledge, s.res.knowledge + 45 * Math.max(0, E.rates(s, 0).knowledge));
    E.log(s, 'news', e.text, e.year);
  }

  // ── time
  E.tick = function (s, dt) {
    if (!(dt > 0)) return;
    var fl = E.flows(s, dt), net = fl.net, caps = E.caps(s), r;
    for (r in net) {
      if (net[r] !== 0) s.res[r] = Math.max(0, Math.min(caps[r], s.res[r] + net[r] * dt));
      if (s.res[r] > 0) s.seen[r] = 1;
    }
    for (var c in fl.crafts) s.made[c] = (s.made[c] || 0) + fl.crafts[c] * dt;
    // staff arrive while there is room and money
    var H = E.housing(s);
    if (s.pop < H && s.res.coin > 0) {
      s.popT += dt * E.mods(s).pop * Math.max(0.1, 0.004 * s.pop);
      while (s.popT >= 1 && s.pop < H) { s.pop += 1; s.popT -= 1; }
      if (s.pop >= H) s.popT = 0;
    }
    if (s.pop > H) { s.pop = H; trimJobs(s); }
    advanceTrials(s, dt);
    E.checkDiscoveries(s);
    s.nextEv -= dt;
    if (s.nextEv <= 0) { fireEvent(s); s.nextEv = 240 + rnd(s) * 300; }
    s.played += dt;
  };
  E.offline = function (s, seconds) {
    var secs = Math.max(0, Math.min(seconds, E.OFFLINE_CAP));
    var before = {}, last = s.log[s.log.length - 1], r;
    for (r in s.res) before[r] = s.res[r];
    var steps = Math.min(4000, Math.max(1, Math.ceil(secs / 5))), dt = secs / steps;
    for (var i = 0; i < steps; i++) E.tick(s, dt);
    var gained = {};
    for (r in s.res) if (s.res[r] - before[r] > 0) gained[r] = s.res[r] - before[r];
    var at = last ? s.log.indexOf(last) : -1;
    return { seconds: secs, capped: seconds > E.OFFLINE_CAP, gained: gained, entries: s.log.slice(at + 1) };
  };

  // ── formatting
  var SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp'];
  E.fmt = function (x) {
    if (x == null || isNaN(x)) return '0';
    if (x === Infinity) return '∞';
    var neg = x < 0; x = Math.abs(x); var out;
    if (x === 0) out = '0';
    else if (x < 0.001) out = x.toFixed(5).replace(/0+$/, '');
    else if (x < 1) out = x.toFixed(x < 0.01 ? 4 : x < 0.1 ? 3 : 2);
    else if (x < 10) out = (Math.floor(x * 100 + 1e-6) / 100).toString();
    else if (x < 1000) out = (Math.floor(x * 10 + 1e-6) / 10).toString();
    else {
      var e = Math.min(SUF.length - 1, Math.floor(Math.log10(x) / 3)), v = x / Math.pow(1000, e);
      out = (v >= 100 ? Math.floor(v) : v >= 10 ? Math.floor(v * 10) / 10 : Math.floor(v * 100) / 100) + SUF[e];
    }
    return (neg ? '-' : '') + out;
  };
  E.fmtInt = function (x) { return x < 1000 ? String(Math.floor(x + 1e-9)) : E.fmt(x); };
  E.fmtTime = function (sec) {
    sec = Math.max(0, Math.round(sec));
    if (sec < 60) return sec + 's';
    if (sec < 3600) return Math.floor(sec / 60) + 'm ' + (sec % 60 < 10 ? '0' : '') + (sec % 60) + 's';
    if (sec < 86400) return Math.floor(sec / 3600) + 'h ' + Math.floor((sec % 3600) / 60) + 'm';
    return Math.floor(sec / 86400) + 'd ' + Math.floor((sec % 86400) / 3600) + 'h';
  };
  E.costText = function (cost) {
    var parts = []; for (var r in cost) parts.push(E.fmt(cost[r]) + ' ' + idx.res[r].name);
    return parts.join(', ');
  };
  E.effectText = function (t) {
    var out = [];
    function nm(id) { return (idx.bld[id] || idx.job[id] || idx.res[id] || idx.craft[id] || { name: id }).name; }
    t.fx.forEach(function (f) {
      var k = f[0];
      if (k === 'b' || k === 'j') out.push(nm(f[1]) + ' ×' + f[2]);
      else if (k === 'jin') out.push(nm(f[1]) + ' uses ' + Math.round((1 - f[3]) * 100) + '% less ' + nm(f[2]).toLowerCase());
      else if (k === 'r') out.push(nm(f[1]) + ' ×' + f[2]);
      else if (k === 'cap') out.push(nm(f[1]) + ' storage ×' + f[2]);
      else if (k === 'capAll') out.push('All storage ×' + f[1]);
      else if (k === 'craft') out.push(idx.res[idx.craft[f[1]].out].name + ' cost ' + Math.round((1 - f[2]) * 100) + '% less to make');
      else if (k === 'click') out.push('Observing ×' + f[1]);
      else if (k === 'clickKn') out.push('Observing also yields knowledge');
      else if (k === 'pop') out.push('Staff arrive ×' + f[1] + ' faster');
      else if (k === 'house') out.push('Housing ×' + f[1]);
      else if (k === 'sigma') out.push('Trials ' + Math.round((1 - f[1]) * 100) + '% less noisy');
      else if (k === 'enrol') out.push('Enrolment ×' + f[1]);
      else if (k === 'nmult') out.push('Trials need ' + Math.round((1 - f[1]) * 100) + '% fewer patients');
      else if (k === 'slot') out.push('+' + f[1] + ' concurrent trial');
      else if (k === 'auto') out.push('A successful stage starts the next automatically');
      else if (k === 'p1') out.push('Phase I success +' + Math.round(f[1] * 100) + '%');
      else if (k === 'bio') out.push('Biomarker selection: targeted therapies show larger effects in selected patients');
    });
    var un = [];
    D.JOBS.forEach(function (j) { if (j.req === t.id) un.push('job: ' + j.name); });
    D.BUILDINGS.forEach(function (b) { if (b.req === t.id) un.push(b.name); });
    D.CRAFTS.forEach(function (c) { if (c.req === t.id) un.push('make ' + idx.res[c.out].name); });
    D.THERAPIES.forEach(function (h) { if (h.req === t.id) un.push('therapy: ' + h.name); });
    if (un.length) out.push('Unlocks ' + un.join(', '));
    if (t.opens != null) out.push('Opens a new era');
    if (t.ledger) out.push('New information in the Ledger');
    if (t.cause) out.push('A cause of cancer identified');
    if (t.theory) out.push('Changes the prevailing theory');
    return out.join(' · ');
  };

  if (D.BALANCE) E.applyBalance(D.BALANCE);
  root.Engine = E;
  if (typeof module === 'object' && module.exports) module.exports = E;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
