/* The Long Cure — engine v2. Pure logic, no DOM. Runs in the browser and in Node (tests and balance runs).
   New in v2: storage caps, staff and jobs, production chains, crafted resources with learning curves, hidden discoveries
   with hints and chance discoveries, and clinical trials driven by enrolment and statistical power instead of timers. */
(function (root) {
  'use strict';
  var D = root.GameData;
  if (!D && typeof require === 'function') {
    require('./data.js'); require('./tech.js'); require('./therapies.js'); require('./collab.js');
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
  E.BASE_HOUSE = 2;             // you start with room for two assistants (see D.STAFF_SCALE)
  var TR = D.TRIALS;

  // ── indexes
  var idx, IMG = {};
  function has(list, x) { return list.indexOf(x) >= 0; }
  function reindex() {
    idx = { tech: {}, bld: {}, ther: {}, res: {}, craft: {}, type: {}, job: {}, craftByOut: {}, collab: {} };
    (D.COLLABS || []).forEach(function (c) { idx.collab[c.id] = c; });
    idx.insight = {}; (D.INSIGHTS || []).forEach(function (x) { idx.insight[x.id] = x; });
    IMG = {}; (D.IMAGING || []).forEach(function (id) { IMG[id] = 1; });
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
  E.collab = function (id) { return idx.collab[id]; };
  E.data = D;

  var TX = function () { return D.TEXT || {}; };
  E.techText = function (id) { return (TX().tech || {})[id] || { who: '', text: '' }; };
  E.therapyText = function (id) { return (TX().ther || {})[id] || { text: '' }; };

  // ── state
  E.newState = function (now, legacy) {
    var s = { v: SAVE_VERSION, t: now || 0, played: 0, era: 0, res: {}, bld: {}, tech: {}, ther: {}, seen: {}, rev: {},
      made: {}, jobs: {}, vis: {}, peak: {}, ss: D.STAFF_SCALE || 1, pop: 0, popT: 0, log: [], ev: {}, nextEv: 300, seed: ((now || 1) >>> 0) || 1, clicks: 0,
      won: false, wonAt: 0, startedAt: now || 0, legacy: legacy || E.newLegacy(), lab: newLab(), queue: [], insight: {}, anomT: 0 };
    D.RES.forEach(function (r) { s.res[r.id] = 0; });
    E.log(s, 'era', D.ERAS[0].intro);
    startRun(s);
    return s;
  };
  E.serialize = function (s) { var o = {}; for (var k in s) if (k.charAt(0) !== '_') o[k] = s[k]; return JSON.stringify(o); };
  E.deserialize = function (str) {
    var s = JSON.parse(str);
    if (!s || typeof s !== 'object' || !s.res || typeof s.res !== 'object') throw new Error('not a save');
    var f = E.newState(s.t); f.log = [];
    for (var k in s) f[k] = s[k];
    f.legacy = cleanLegacy(s.legacy); f.lab = cleanLab(s.lab);
    f.queue = Array.isArray(s.queue) ? s.queue.filter(function (q) { return q && (q.k === 't' ? idx.tech[q.id] : q.k === 'b' ? idx.bld[q.id] : false); }).map(function (q) { return { k: q.k, id: q.id }; }) : [];
    if (!s.vis || typeof s.vis !== 'object') { // saves from before first-sight rules: keep what the player has already seen
      s.vis = {};
      for (var vb in s.seen || {}) if (/^[bct]\./.test(vb)) s.vis[vb] = 1;
      for (var vt in s.tech || {}) s.vis['t.' + vt] = 1;
      f.vis = s.vis;
    }
    ['res', 'bld', 'tech', 'ther', 'seen', 'rev', 'made', 'jobs', 'ev', 'vis', 'insight', 'peak'].forEach(function (g) { if (!f[g] || typeof f[g] !== 'object' || Array.isArray(f[g])) f[g] = {}; });
    if (!Array.isArray(f.log)) f.log = [];
    D.RES.forEach(function (r) { if (typeof f.res[r.id] !== 'number' || !isFinite(f.res[r.id]) || f.res[r.id] < 0) f.res[r.id] = 0; });
    for (var r in f.res) if (!idx.res[r]) delete f.res[r];
    ['tech', 'bld', 'ther', 'job'].forEach(function (g) { var store = g === 'job' ? f.jobs : f[g], map = idx[g]; for (var id in store) if (!map[id]) delete store[id]; });
    for (var b in f.bld) if (!(f.bld[b] >= 0)) f.bld[b] = 0; else f.bld[b] = Math.floor(f.bld[b]);
    for (var j in f.jobs) if (!(f.jobs[j] >= 0)) f.jobs[j] = 0; else f.jobs[j] = Math.floor(f.jobs[j]);
    if (!(f.era >= 0 && f.era < D.ERAS.length)) f.era = Math.max(0, Math.min(D.ERAS.length - 1, Math.floor(f.era) || 0));
    if ((s.v || 1) < 2) migrate1(f);
    if (!(f.pop >= 0)) f.pop = 0;
    var ss = D.STAFF_SCALE || 1, was = s.ss || 2;   // saves from before staff scale was recorded used 2
    if (was !== ss) {   // the same work done by fewer (or more) hands: scale workers, never below one in a staffed job
      var fk = ss / was; f.pop = Math.floor(f.pop * fk);
      for (var jj in f.jobs) if (f.jobs[jj] > 0) f.jobs[jj] = Math.max(1, Math.floor(f.jobs[jj] * fk));
      f.ss = ss;
    }
    for (var h in f.ther) {
      var st = f.ther[h];
      if (!st || typeof st !== 'object') { delete f.ther[h]; continue; }
      if (st.st !== 0 && st.st !== 1 && st.st !== 2) st.st = 0;
      st.ph = Math.max(0, Math.floor(st.ph || 0)); st.fails = st.fails || 0; st.got = st.got || 0; st.n = st.n || 0;
      if (typeof st.eu !== 'number') st.eu = estErr(f, h);
    }
    evolveJobs(f, true);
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
    E.log(f, 'era', 'This save comes from an earlier version. Your discoveries and therapies are kept; workers, storage and trials now work differently.');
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
    // kept inside the current era's span: an early discovery of the next era does not move the calendar on
    var span = (D.ERAS[s.era || 0] || {}).span || '', m = span.match(/(\d{3,4})\D+(\d{3,4})?/);
    if (m) { var lo = +m[1], hi = m[2] ? +m[2] : Infinity; y = Math.max(lo, Math.min(hi, y)); }
    return y;
  };

  // ── modifiers from technologies and buildings
  E.mods = function (s) {
    if (s._m) return s._m;
    var m = { b: {}, j: {}, jin: {}, r: {}, cap: {}, craft: {}, jb: {}, click: 1, clickKn: 0, pop: 1, house: 1,
      sigma: 1, enrol: 1, nmult: 1, slots: 1, auto: false, p1: 0, bio: false };
    function mul(o, k, v) { o[k] = (o[k] || 1) * v; }
    var team = E.team(s), L = D.LEGACY, imaging = has(team, 'franklin'), tu = has(team, 'tu') ? 1 + L.tuPerEra * s.era : 1;
    var grudge = E.grudge(s);
    function apply(fx, amp) { // amp(value, kind) scales the bonus part of an effect
      for (var i = 0; i < fx.length; i++) {
        var f = fx[i], k = f[0];
        if (amp) { f = f.slice(); var vi = k === 'jin' ? 3 : (k === 'b' || k === 'j' || k === 'r' || k === 'cap' || k === 'craft') ? 2 : 1; if (typeof f[vi] === 'number') f[vi] = amp(f[vi], k); }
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
    function boost(x) { return function (v, k) { if (k === 'clickKn' || k === 'slot' || k === 'p1') return v; return v < 1 ? Math.pow(v, x) : 1 + (v - 1) * x; }; }
    for (var id in s.tech) {
      var t = idx.tech[id]; if (!t) continue;
      var a = 1;
      if (imaging && IMG[id]) a *= L.imagingBoost;
      if (tu > 1 && t.era <= 1) a *= tu;
      apply(t.fx, a !== 1 ? boost(a) : null);
    }
    for (var iid in (s.insight || {})) { var ins = idx.insight[iid]; if (ins && ins.fx) apply(ins.fx, null); }
    var pair = E.pair(s);
    team.forEach(function (cid) {
      var c = idx.collab[cid]; if (!c || !c.fx) return;
      apply(c.fx, grudge === cid ? boost(0.5) : pair ? function (v) { return v * L.pairBoost; } : null);
    });
    if (has(team, 'mullis') && s.legacy.mullis && idx.res[s.legacy.mullis]) {
      mul(m.r, 'knowledge', L.mullisTax); mul(m.r, 'coin', L.mullisTax);
      mul(m.r, s.legacy.mullis, E.mullisAmp(s));
    }
    (s.lab.buffs || []).forEach(function (b) { if (b.until > s.played) mul(m.r, b.r, b.m); });
    var en = (s.legacy && s.legacy.endow) || {};
    if (en.chair) mul(m.r, 'knowledge', Math.pow(1.08, en.chair));
    if (en.fellowship) m.nmult *= Math.pow(0.95, en.fellowship);
    if (en.almshouse) m.pop *= Math.pow(1.15, en.almshouse);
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
    if (m.capAll) for (var r3 in c) if (c[r3] !== Infinity && r3 !== 'coin') c[r3] *= m.capAll;   // coin storage comes only from buildings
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
  /* A job with `next` evolves: once the next job is unlocked, its workers move across and the old job is retired. */
  E.jobRetired = function (s, j) {   // evolved into its successor, or past its last era (`until`)
    if (j.until != null && s.era > j.until) return true;
    var n = j.next && idx.job[j.next]; return !!(n && (!n.req || s.tech[n.req]));
  };
  E.jobVisible = function (s, j) { return (!j.req || !!s.tech[j.req]) && !E.jobRetired(s, j); };
  E.jobFrom = function (id) { for (var i = 0; i < D.JOBS.length; i++) if (D.JOBS[i].next === id) return D.JOBS[i]; return null; };
  function evolveJobs(s, quiet) {
    D.JOBS.forEach(function (j) {
      if (!E.jobRetired(s, j) || !(s.jobs[j.id] > 0)) return;
      var n = idx.job[j.next], k = s.jobs[j.id];
      if (!n || (j.until != null && s.era > j.until)) {   // no longer needed: the workers are free for other work
        s.jobs[j.id] = 0;
        if (!quiet) E.log(s, 'tech', j.name + ' is no longer needed: ' + k + ' ' + (k === 1 ? 'worker is' : 'workers are') + ' free for other work.');
        return;
      }
      s.jobs[j.next] = (s.jobs[j.next] || 0) + k; s.jobs[j.id] = 0;
      if (!quiet) E.log(s, 'tech', 'Your ' + k + ' ' + j.name.toLowerCase() + (k === 1 ? '' : 's') + ' now work as ' + n.name.toLowerCase() + (k === 1 ? '' : 's') + '.');
    });
  }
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
  E.HAND = 1.5;   // made by hand, an item costs half as much again as what a worker at the bench spends on it
  E.handCost = function (s, c) { var o = E.craftCost(s, c); for (var r in o) o[r] *= E.HAND; return o; };
  E.craftUnlocked = function (s, c) { return !c.req || !!s.tech[c.req]; };
  E.craftVisible = function (s, c) {
    if (!E.craftUnlocked(s, c)) return false;
    return (s.made[c.id] || 0) > 0 || gate(s, 'c.' + c.id, E.craftCost(s, c));
  };
  E.craft = function (s, id, times) {
    var c = idx.craft[id]; if (!c || !E.craftVisible(s, c)) return 0;
    var done = 0; times = times || 1;
    while (done < times) {
      var cost = E.handCost(s, c); if (!E.canAfford(s, cost)) break;
      pay(s, cost); s.res[c.out] += 1; s.made[id] = (s.made[id] || 0) + 1; s.seen[c.out] = 1; done++;
    }
    if (done) serendipity(s);
    return done;
  };

  /* ── production. Producers first, then converters in definition order; a converter runs at the fraction of capacity
     its scarcest input allows. dt > 0 lets the tick use stock on hand; dt = 0 gives a steady-state display rate. */
  function outMult(m, kind, id, r) {
    return (kind === 'j' ? (m.j[id] || 1) * (m.jb[id] || 1) : (m.b[id] || 1)) * (m.r[r] || 1);
  }
  E.BASE_PATIENTS = 0.03;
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
    net.patients += E.BASE_PATIENTS * (m.r.patients || 1);   // the sick come to your door whatever you build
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
      if (u.d.cure && u.inp.patients) {   // of the patients seen, the share your treatments now save
        if (m._cure == null) m._cure = E.survival(s).overall;
        net.cured += u.inp.patients * e * m._cure;
      }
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
  E.techCost = function (t, s) { // knowledge scales with bal.tech; materials with bal.mat (falls back to bal.tech)
    var f = eraFactor('tech', t.era), fm = bal && bal.mat ? eraFactor('mat', t.era) : f, c = {}, r;
    if (t.cost) { for (r in t.cost) c[r] = t.cost[r] <= 20 ? t.cost[r] : round2(t.cost[r] * f); return c; }
    if (t.w > 0 && !(s && t.id === 'double_helix' && E.pair(s))) c.knowledge = round2(t.w * D.ERA_SCALE[t.era] * f);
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
    if (E.revealed(s, t)) return t.auto ? 'hidden' : (gate(s, 't.' + t.id, E.techCost(t, s)) ? 'open' : 'hidden');
    return t.hint ? 'rumour' : 'hidden';
  };
  E.techVisible = function (s, t) { return E.techState(s, t) === 'open'; };
  E.availableTechs = function (s) { return D.TECHS.filter(function (t) { return E.techState(s, t) === 'open'; }); };
  E.rumours = function (s) { return D.TECHS.filter(function (t) { return E.techState(s, t) === 'rumour'; }); };
  E.techBlocked = function (s, t) {
    if (t.needTher) {
      var miss = t.needTher.filter(function (id) { return !(s.ther[id] && s.ther[id].st === 2); });
      if (miss.length) return 'Needs ' + miss.map(function (id) { return idx.ther[id] ? idx.ther[id].name : id; }).join(' and ') + ' in practice';
    }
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
    evolveJobs(s);
    if (t.opens != null && t.opens > s.era) { s.era = t.opens; E.log(s, 'era', D.ERAS[s.era].name + ' (' + D.ERAS[s.era].span + '). ' + D.ERAS[s.era].intro, t.year); evolveJobs(s); }
    if (t.win && !s.won) { s.won = true; s.wonAt = s.played; s.legacy.wins++; }
    if (t.auto) (s._found = s._found || []).push(t.id);
  }
  E.buyTech = function (s, id) {
    var t = idx.tech[id]; if (!t || E.techState(s, t) !== 'open' || E.techBlocked(s, t)) return false;
    var c = E.techCost(t, s); if (!E.canAfford(s, c)) return false;
    pay(s, c); acquire(s, t); serendipity(s); return true;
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
  E.GATE = 1 / 3;
  E.noGate = false;
  function gate(s, key, cost) {
    if (E.noGate || s.vis[key]) return true;
    // shown once you have ever held a third of each cost (capped at storage): a material burned as fast as it is
    // made cannot hide it for good, because what counts is the most you have had
    var caps = E.caps(s), pk = s.peak || (s.peak = {});
    for (var r in cost) {
      var have = Math.max(pk[r] || 0, s.res[r] || 0), need = Math.min(cost[r], caps[r]);
      if (have > (pk[r] || 0)) pk[r] = have;
      if (have < E.GATE * need - 1e-9) return false;
    }
    s.vis[key] = 1;
    return true;
  }
  E.gate = gate;
  E.buildingUnlocked = function (s, b) {
    if (b.req && !s.tech[b.req]) return false;
    if (b.needAny && !b.needAny.some(function (x) { return s.bld[x] > 0; }) && !(s.bld[b.id] > 0)) return false;
    return true;
  };
  E.buildingMaxed = function (s, b) { return b.max != null && (s.bld[b.id] || 0) >= b.max; };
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
    if (s.clicks === 1543) E.checkHonours(s);
    serendipity(s);
    if (m.clickKn > 0) s.res.knowledge = Math.min(caps.knowledge, s.res.knowledge + m.clickKn * Math.max(1, E.rates(s, 0).knowledge));
    return m.click;
  };
  E.buyBuilding = function (s, id) {
    var b = idx.bld[id]; if (!b || !E.buildingVisible(s, b)) return false;
    if (E.buildingMaxed(s, b)) return false;
    var c = E.buildingCost(s, b); if (!E.canAfford(s, c)) return false;
    pay(s, c); s.bld[id] = (s.bld[id] || 0) + 1; dirty(s); serendipity(s); return true;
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
    var scale = TR.nScale[era] * m.nmult * h.w * (s.insight && s.insight.lakatos ? Math.max(0.5, 1 - 0.1 * (st.fails || 0)) : 1), isP1 = stages === 3 && ph === 0, sizes = [];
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
    if (!info.isPhase1 && k > 0) s.lab.bigTrial = 1;
    if (!info.isPhase1) st.allLarge = (st.allLarge !== false) && k === 2;   // every sized stage run Large (Sagan)
    s.lab.maxRunning = Math.max(s.lab.maxRunning || 0, E.runningTrials(s));
    return true;
  };
  E.stopTrial = function (s, id) { var st = s.ther[id]; if (!st || st.st !== 1) return false; st.st = 0; st.got = 0; return true; };
  function resolveTrial(s, h, st) {
    var info = E.trialInfo(s, h), tx = E.therapyText(h.id), rate = E.rates(s, 0), caps = E.caps(s);
    var dataGain = Math.min(caps.data - s.res.data, st.n * 0.5); if (dataGain > 0 && s.tech.institutes) s.res.data += dataGain;
    if (rnd(s) < st.p) {
      if (info.phase >= info.stages - 1) {
        st.st = 2; st.got = 0; dirty(s); s.lab.failRun = 0;
        E.log(s, 'approval', h.name + ': now in practice' + (tx.text ? '. ' + tx.text : '.'), h.year);
        maybeReview(s);
        return 'approved';
      }
      st.ph = info.phase + 1; st.st = 0; st.got = 0; s.lab.failRun = 0;
      E.log(s, 'trial', h.name + ': ' + info.name + ' succeeded (' + st.n + ' patients).');
      maybeReview(s);
      if (E.mods(s).auto) E.startTrial(s, h.id, st.sz);
      return 'advanced';
    }
    st.fails = (st.fails || 0) + 1; st.st = 0; st.got = 0;
    if (info.phase >= 0 && s.era >= 6 && !s.lab.ops.some(function (o) { return o.k === 'fudge'; }) && rnd(s) < 0.35)
      addOp(s, { k: 'fudge', h: h.id, text: pick(s, D.LAB.fudge), cost: {}, exp: s.played + 300 });
    s.lab.fails = (s.lab.fails || 0) + 1; s.lab.failRun = (s.lab.failRun || 0) + 1; s.lab.failMax = Math.max(s.lab.failMax || 0, s.lab.failRun);
    s.res.knowledge = Math.min(caps.knowledge, s.res.knowledge + 60 * Math.max(0, rate.knowledge) * (s.insight && s.insight.popper ? 2 : 1));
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
    var pk = s.peak || (s.peak = {});   // the most of each resource ever held (for first sight of discoveries)
    for (var pr in s.res) if (s.res[pr] > (pk[pr] || 0)) pk[pr] = s.res[pr];
    var fl = E.flows(s, dt), net = fl.net, caps = E.caps(s), r;
    for (r in net) {
      if (net[r] !== 0) s.res[r] = Math.max(0, Math.min(caps[r], s.res[r] + net[r] * dt));
      if (s.res[r] > 0) s.seen[r] = 1;
    }
    for (var c in fl.crafts) s.made[c] = (s.made[c] || 0) + fl.crafts[c] * dt;
    // staff arrive while there is room and money
    var H = E.housing(s);
    if (s.pop < H && s.res.coin > 0) {
      s.popT += dt * E.mods(s).pop * Math.max(0.1 * (D.STAFF_SCALE || 1), 0.004 * (D.STAFF_SCALE || 1) * s.pop);
      while (s.popT >= 1 && s.pop < H) { s.pop += 1; s.popT -= 1; }
      if (s.pop >= H) s.popT = 0;
    }
    if (s.pop > H) { s.pop = H; trimJobs(s); }
    advanceTrials(s, dt);
    E.checkDiscoveries(s);
    labTick(s, dt);
    anomalyTick(s, dt);
    modernTick(s, dt);
    E.runQueue(s);
    E.checkHonours(s);
    s.nextEv -= dt;
    if (s.nextEv <= 0) { fireEvent(s); s.nextEv = 240 + rnd(s) * 300; }
    s.played += dt;
  };
  E.offline = function (s, seconds) {
    var cap = E.offlineCap(s), secs = Math.max(0, Math.min(seconds, cap)), bonus = E.curieBonus(s, secs);
    secs += bonus;
    var before = {}, last = s.log[s.log.length - 1], r;
    for (r in s.res) before[r] = s.res[r];
    var steps = Math.min(4000, Math.max(1, Math.ceil(secs / 5))), dt = secs / steps;
    for (var i = 0; i < steps; i++) E.tick(s, dt);
    var gained = {};
    for (r in s.res) if (s.res[r] - before[r] > 0) gained[r] = s.res[r] - before[r];
    var at = last ? s.log.indexOf(last) : -1;
    return { seconds: secs - bonus, bonus: bonus, capped: seconds > cap, cap: cap, gained: gained, entries: s.log.slice(at + 1) };
  };

  // ── legacy: publication, citations and collaborators. The legacy object travels from run to run inside the save.
  E.newLegacy = function () {
    return { pubs: 0, wins: 0, cites: 0, earned: 0, rec: {}, team: [], mullis: null, mendel: [], bestEra: 0, bestSurv: 0, history: [], honours: {}, endow: {} };
  };
  function cleanLegacy(g) {
    var f = E.newLegacy();
    if (!g || typeof g !== 'object' || Array.isArray(g)) return f;
    ['pubs', 'wins', 'cites', 'earned', 'bestEra', 'bestSurv'].forEach(function (k) { if (typeof g[k] === 'number' && isFinite(g[k]) && g[k] >= 0) f[k] = g[k]; });
    f.pubs = Math.floor(f.pubs); f.wins = Math.floor(f.wins); f.bestEra = Math.min(D.ERAS.length - 1, Math.floor(f.bestEra));
    if (g.rec && typeof g.rec === 'object') for (var id in g.rec) if (idx.collab[id]) f.rec[id] = 1;
    if (Array.isArray(g.team)) g.team.forEach(function (id) { if (f.rec[id] && f.team.indexOf(id) < 0) f.team.push(id); });
    if (!E.teamOk(f.team, f)) f.team = [];
    if (typeof g.mullis === 'string' && D.MULLIS_RES.indexOf(g.mullis) >= 0) f.mullis = g.mullis;
    if (Array.isArray(g.mendel)) g.mendel.forEach(function (id) { var t = idx.tech[id]; if (t && t.era === 0 && t.opens == null && f.mendel.indexOf(id) < 0) f.mendel.push(id); });
    if (Array.isArray(g.history)) f.history = g.history.filter(function (h) { return h && typeof h === 'object'; }).slice(-50);
    if (g.honours && typeof g.honours === 'object') (D.HONOURS || []).forEach(function (h) { if (g.honours[h.id]) f.honours[h.id] = 1; });
    if (g.endow && typeof g.endow === 'object') (D.ENDOW || []).forEach(function (e) { var v = Math.floor(+g.endow[e.id] || 0); if (v > 0) f.endow[e.id] = Math.min(e.max, v); });
    return f;
  }
  function newLab() {
    return { integrity: 100, falsified: 0, confT: 1500, predT: 1200, presT: 2700, cites: 0, pt: 0, ph: 0, ops: [], buffs: [], opN: 0, grantT: 600, freezeT: 2400, jumpT: 900, flemT: -1e9, revT: 0, freezes: 0, maxRound: 0, fails: 0, failRun: 0, failMax: 0, bigTrial: 0, maxRunning: 0 };
  }
  function cleanLab(l) {
    var f = newLab();
    if (!l || typeof l !== 'object' || Array.isArray(l)) return f;
    for (var k in f) if (typeof f[k] === 'number' && typeof l[k] === 'number' && isFinite(l[k])) f[k] = l[k];
    if (Array.isArray(l.ops)) f.ops = l.ops.filter(function (o) { return o && typeof o === 'object' && typeof o.k === 'string' && o.cost && typeof o.cost === 'object'; });
    if (Array.isArray(l.buffs)) f.buffs = l.buffs.filter(function (b) { return b && idx.res[b.r] && b.m > 0 && b.until > 0; });
    return f;
  }
  function startRun(s) { // perks that act once, at the start of a run
    if (has(E.team(s), 'mendel') && s.legacy.mendel.length) {
      s.legacy.mendel.forEach(function (id) { if (idx.tech[id]) { s.tech[id] = 1; s.rev[id] = 1; s.vis['t.' + id] = 1; } });
      dirty(s);
      E.log(s, 'big', 'Gregor Mendel has kept your old notes: ' + s.legacy.mendel.length + ' discoveries are already in the notebook.');
    }
  }
  E.slots = function (s) { var L = D.LEGACY; return s.legacy.wins > 0 || s.legacy.pubs >= L.slotsAfterPubs ? L.slotsAfterWin : L.slots; };
  E.team = function (s) { return (s.legacy && s.legacy.team) || []; };
  E.hasCollab = function (s, id) { return has(E.team(s), id); };
  E.pair = function (s) { var t = E.team(s); return has(t, 'watson') && has(t, 'crick'); };
  /* Which collaborator is under Franklin's grudge (only one of Watson and Crick alongside her), or null. */
  E.grudge = function (s) {
    var t = E.team(s); if (!has(t, 'franklin')) return null;
    var w = has(t, 'watson'), c = has(t, 'crick');
    return w && !c ? 'watson' : c && !w ? 'crick' : null;
  };
  /* A team is allowed if it fits the slots, everyone is recruited, and Franklin is not asked to work with both Watson and Crick. */
  E.teamOk = function (team, g, slots) {
    if (slots != null && team.length > slots) return false;
    for (var i = 0; i < team.length; i++) if (!g.rec[team[i]] || team.indexOf(team[i]) !== i) return false;
    return !(has(team, 'franklin') && has(team, 'watson') && has(team, 'crick'));
  };
  E.mullisAmp = function (s) { return Math.pow(2, 1 + Math.floor(s.era / 2)); };
  E.curieBonus = function (s, secs) { // extra seconds credited: integral of 2^(-t/h) over the time away
    if (!s.legacy || !has(E.team(s), 'curie') || !(secs > 0)) return 0;
    var h = D.LEGACY.curieHalfLife;
    return h / Math.LN2 * (1 - Math.pow(2, -secs / h));
  };
  E.title = function (s) {
    var t = ''; (D.LEGACY.titles || []).forEach(function (x) { if (s.legacy.pubs >= x.pubs) t = x.title; });
    return t;
  };
  E.canPublish = function (s) { return s.era >= D.LEGACY.publishEra || s.won; };
  /* Citations a publication of this run would earn. Superlinear in progress, so that a long run earns more per hour than
     repeated short ones (checked with tools/bot.js: about 6 an hour for a run written up in The Cell, 16 for a win). */
  E.citations = function (s) {
    var sv = E.survival(s).overall, n = E.approvedCount(s);
    var base = 3 * s.era * s.era + 1.5 * n + 250 * sv * sv + (s.won ? 150 : 0), bonus = (s.lab.cites || 0) + Math.floor(s.res.anomalies || 0) * ((D.ANOMALY || {}).cites || 0);
    var credit = E.hasCollab(s, 'franklin') && !E.grudge(s) ? D.LEGACY.franklinCredit : 1;
    var integ = 0.7 + 0.3 * Math.max(0, Math.min(100, s.lab.integrity == null ? 100 : s.lab.integrity)) / 100;
    return { base: base, bonus: bonus, credit: credit, mult: D.LEGACY.citeMult || 1, integ: integ, total: Math.round((base + bonus) * credit * (D.LEGACY.citeMult || 1) * integ) };
  };
  E.recruit = function (s, id) {
    var c = idx.collab[id], g = s.legacy;
    if (!c || g.rec[id] || g.cites < c.cost) return false;
    g.cites -= c.cost; g.rec[id] = 1;
    return true;
  };
  /* Publish: bank the citations, remember what this run achieved, and begin a new run with the chosen team. */
  E.apc = function (s) { return roundCost(Math.max(2e4, 300 * Math.max(0, E.rates(s, 0).coin))); };   // open access: five minutes of income
  E.publish = function (s, team, mullisRes, now, recruits, oa) {
    if (!E.canPublish(s)) return null;
    var g = s.legacy, c = E.citations(s), spend = 0, rec = {}, id;
    if (oa) { if (s.era < 6 || s.res.coin < E.apc(s)) return null; c.total = Math.round(c.total * 1.25); }
    if (s.lab.falsified > 0 && rnd(s) < Math.min(0.9, 0.4 + 0.15 * s.lab.falsified)) {
      c.total = Math.round(c.total * 0.5); g.retractions = (g.retractions || 0) + 1;
      E.log(s, 'retraction', 'Retraction: a figure in this paper was found to have been altered. Half its citations are lost.');
    }
    recruits = (recruits || []).filter(function (x, i, a) { return idx.collab[x] && !g.rec[x] && a.indexOf(x) === i; });
    recruits.forEach(function (x) { spend += idx.collab[x].cost; });
    if (spend > g.cites + c.total) return null;
    for (id in g.rec) rec[id] = 1;
    recruits.forEach(function (x) { rec[x] = 1; });
    team = (team || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (!E.teamOk(team, { rec: rec }, E.slots(s))) return null;
    if (oa) s.res.coin -= E.apc(s);
    g.pubs++; g.cites += c.total - spend; g.earned += c.total; g.rec = rec;
    E.checkHonours(s, { pub: true });
    g.bestEra = Math.max(g.bestEra, s.era); g.bestSurv = Math.max(g.bestSurv, E.survival(s).overall);
    D.TECHS.forEach(function (t) { if (s.tech[t.id] && t.era === 0 && t.opens == null && g.mendel.indexOf(t.id) < 0) g.mendel.push(t.id); });
    g.history.push({ n: g.pubs, era: s.era, year: E.year(s), cites: c.total, surv: E.survival(s).overall, played: s.played, won: !!s.won, wonAt: s.wonAt || 0, team: E.team(s).slice() });
    if (g.history.length > 50) g.history.splice(0, g.history.length - 50);
    g.team = team;
    if (mullisRes && D.MULLIS_RES.indexOf(mullisRes) >= 0) g.mullis = mullisRes;
    if (has(team, 'mullis') && !g.mullis) g.mullis = 'reagents';
    var n = E.newState(now || s.t || 1, g);
    if (n.seed === s.seed) n.seed = (s.seed ^ 0x5bd1e995) >>> 0;
    E.log(n, 'pub', 'Publication ' + g.pubs + ' is out: ' + c.total + ' citations. A new notebook, page one.');
    return n;
  };

  // ── the queue: discoveries and institutions bought, in order, as soon as they can be afforded
  E.QUEUE_ERAS = [2, 4, 6];        // +1 slot on reaching each of these eras
  E.QUEUE_PUBS = [2, 5];           // +1 slot at each of these numbers of publications
  E.queueSlots = function (s) {
    var n = 1;
    E.QUEUE_ERAS.forEach(function (e) { if (s.era >= e) n++; });
    E.QUEUE_PUBS.forEach(function (p) { if (s.legacy.pubs >= p) n++; });
    return n;
  };
  function queueValid(s, q) {
    if (q.k === 't') { var t = idx.tech[q.id]; return !!t && !s.tech[q.id] && E.techState(s, t) === 'open'; }
    var b = idx.bld[q.id]; return !!b && E.buildingVisible(s, b) && !E.buildingMaxed(s, b);
  }
  E.queued = function (s, k, id) { for (var i = 0; i < s.queue.length; i++) if (s.queue[i].k === k && s.queue[i].id === id) return i; return -1; };
  E.enqueue = function (s, k, id) {
    var q = { k: k, id: id };
    if (s.queue.length >= E.queueSlots(s) || (k === 't' && E.queued(s, k, id) >= 0) || !queueValid(s, q)) return false;
    s.queue.push(q); return true;
  };
  E.dequeue = function (s, i) { if (i >= 0 && i < s.queue.length) { s.queue.splice(i, 1); return true; } return false; };
  /* Buys the first item it can; an item that can no longer be bought (already owned, maxed) is dropped. Items behind
     an unaffordable one wait their turn: the queue keeps its order, so it is a plan, not a shopping list. */
  E.runQueue = function (s) {
    var guard = 0;
    while (s.queue.length && guard++ < 20) {
      var q = s.queue[0];
      if (!queueValid(s, q)) { s.queue.shift(); continue; }
      if (q.k === 't') {
        var t = idx.tech[q.id], eraBefore = s.era;
        if (E.techBlocked(s, t) || !E.canAfford(s, E.techCost(t, s))) return;
        E.buyTech(s, q.id); s.queue.shift();
        (s._qbought = s._qbought || []).push({ id: q.id, opened: s.era !== eraBefore ? s.era : null });
      } else {
        if (!E.buyBuilding(s, q.id)) return;
        s.queue.shift();
      }
    }
  };
  E.takeQueued = function (s) { var f = s._qbought || []; s._qbought = []; return f; };

  // ── honours, endowments and records
  E.honourCount = function (s) { var n = 0; for (var id in s.legacy.honours) n++; return n; };
  E.checkHonours = function (s, ctx) {
    var g = s.legacy, got = [];
    (D.HONOURS || []).forEach(function (h) {
      if (g.honours[h.id]) return;
      var ok = false; try { ok = !!h.test(s, E, ctx || {}); } catch (e) { ok = false; }
      if (!ok) return;
      g.honours[h.id] = 1; g.cites += D.HONOUR_CITES; g.earned += D.HONOUR_CITES; got.push(h);
      // journal form: 'Name: what you did. (Attribution.) +10 citations.'
      var what = h.text.replace(/^[^:.(]{1,40}:\s+/, '');   // drop a lead-in like 'Keep the candle lit:'; the attribution stays
      var q = /[?!]$/.test(h.name);   // 'Association or Causation? Identify ...'
      what = (q ? what.charAt(0).toUpperCase() : what.charAt(0).toLowerCase()) + what.slice(1);
      E.log(s, 'honour', h.name.replace(/[.]$/, '') + (q ? ' ' : ': ') + what + ' +' + D.HONOUR_CITES + ' citations.');
    });
    return got;
  };
  E.endowLevel = function (s, id) { return (s.legacy.endow && s.legacy.endow[id]) || 0; };
  E.endowCost = function (s, id) {
    var e = null; (D.ENDOW || []).forEach(function (x) { if (x.id === id) e = x; });
    if (!e || E.endowLevel(s, id) >= e.max) return null;
    return Math.round(e.base * Math.pow(e.grow, E.endowLevel(s, id)));
  };
  E.endow = function (s, id) {
    var c = E.endowCost(s, id); if (c == null || s.legacy.cites < c) return false;
    s.legacy.cites -= c; s.legacy.endow[id] = E.endowLevel(s, id) + 1; dirty(s);
    return true;
  };
  E.offlineCap = function (s) { return E.OFFLINE_CAP + 4 * 3600 * E.endowLevel(s, 'bequest'); };
  E.records = function (s) {
    var h = s.legacy.history, r = { runs: h.length, fastest: null, best: null, furthest: null };
    h.forEach(function (x) {
      if (x.won && (r.fastest == null || (x.wonAt || x.played) < r.fastest)) r.fastest = x.wonAt || x.played;
      if (r.best == null || x.cites > r.best.cites) r.best = x;
      if (r.furthest == null || x.year > r.furthest) r.furthest = x.year;
    });
    return r;
  };

  // ── anomalies: a slow trickle from the Targets era on, spent on insights
  E.anomalyRate = function (s) { // anomalies per second
    var A = D.ANOMALY; if (!A || s.era < A.era) return 0;
    var f = 1, b; for (b in A.boost) f += (s.bld[b] || 0) * A.boost[b];
    f = Math.min(f, A.boostCap || 1.5);   // facilities help, but it stays a trickle
    for (b in A.techBoost) if (s.tech[b]) f *= A.techBoost[b];
    return f / A.every;
  };
  function anomalyTick(s, dt) {
    var r = E.anomalyRate(s); if (!r) return;
    s.anomT = (s.anomT || 0) + r * dt;
    while (s.anomT >= 1) {
      s.anomT -= 1; s.res.anomalies = (s.res.anomalies || 0) + 1; s.seen.anomalies = 1;
      if (!s.seen.anom_first) { s.seen.anom_first = 1; E.log(s, 'anomaly', D.ANOMALY.first); }
      else E.log(s, 'anomaly', 'Anomaly. ' + pick(s, D.ANOMALY.lines));
    }
  }
  E.insightVisible = function (s) { return s.era >= (D.ANOMALY || {}).era || (s.res.anomalies || 0) > 0; };
  E.buyInsight = function (s, id) {
    var x = idx.insight[id]; if (!x || (!x.repeat && s.insight[id]) || (s.res.anomalies || 0) < x.cost) return false;
    s.res.anomalies -= x.cost;
    if (x.repeat) addKnow(s, 600); else { s.insight[id] = 1; dirty(s); }
    return true;
  };

  // ── lab life: grants, Reviewer 2, freezers, jumping genes, serendipity and posters
  function pick(s, list) { return list[Math.floor(rnd(s) * list.length) % list.length]; }
  function addKnow(s, seconds) {
    var caps = E.caps(s), k = Math.max(5, seconds * Math.max(0, E.rates(s, 0).knowledge));
    s.res.knowledge = Math.min(caps.knowledge, s.res.knowledge + k);
    return k;
  }
  function roundCost(x) { return x < 20 ? Math.max(1, Math.round(x)) : round2(x); }
  function serendipity(s) { // Alexander Fleming: any action may turn up something
    if (!E.hasCollab(s, 'fleming') || s.played - s.lab.flemT < D.LEGACY.flemingCool) return;
    if (rnd(s) >= D.LEGACY.flemingP) return;
    s.lab.flemT = s.played;
    addKnow(s, D.LEGACY.flemingKnow);
    var line = 'Serendipity. ' + pick(s, D.LAB.serendipity), rum = E.rumours(s);
    if (rum.length && rnd(s) < 0.4) { var t = rum[Math.floor(rnd(s) * rum.length)]; s.rev[t.id] = 1; line += ' It points straight at ' + t.name.toLowerCase() + '.'; }
    E.log(s, 'luck', line);
  }
  E.ops = function (s) { return s.lab.ops; };
  /* Modern-era pressures: conferences (from Immunity), predatory journals (from Targets), and publish-or-perish (from Immunity). */
  function modernTick(s, dt) {
    var L = s.lab, has = function (k) { return L.ops.some(function (o) { return o.k === k; }); };
    if (L.integrity < 100) L.integrity = Math.min(100, L.integrity + dt * 0.0005);   // slow recovery
    if (s.era >= 5) { L.predT -= dt;
      if (L.predT <= 0) { L.predT = 2400 + rnd(s) * 1200; if (!has('predatory')) addOp(s, { k: 'predatory', text: pick(s, D.LAB.predatoryOffer), cost: { coin: roundCost(Math.max(40, 60 * Math.max(0, E.rates(s, 0).coin))) }, exp: s.played + 400 }); } }
    if (s.era >= 6) {
      L.confT -= dt;
      if (L.confT <= 0) { L.confT = 1500 + rnd(s) * 900; if (!has('conf')) addOp(s, { k: 'conf', text: pick(s, D.LAB.confOffer), cost: { coin: roundCost(Math.max(60, 50 * Math.max(0, E.rates(s, 0).coin))) }, exp: s.played + 900 }); }
      L.presT -= dt;
      if (L.presT <= 0) { L.presT = 2700; if (!has('perish')) addOp(s, { k: 'perish', text: pick(s, D.LAB.perishOffer), cost: {}, exp: s.played + 600 }); }
    }
  }
  function passStage(s, h, st) { // a stage passed on a corrected figure: as a success, without the trial's own draw
    var info = E.trialInfo(s, h);
    if (info.phase >= info.stages - 1) { st.st = 2; st.got = 0; dirty(s); E.log(s, 'approval', h.name + ': now in practice (on a corrected figure).', h.year); }
    else { st.ph = info.phase + 1; st.st = 0; st.got = 0; E.log(s, 'trial', h.name + ': ' + info.name + ' passed on a corrected figure.'); }
  }
  /* Hallmarks: for each, the discoveries and therapies this run has tied to it, and a status: 'treated' (a tagged therapy
     is in practice), 'understood' (a tagged discovery is made) or 'unknown'. */
  E.hallmarks = function (s) {
    return D.HALLMARKS.map(function (h) {
      var t = h.tech.filter(function (id) { return s.tech[id]; }),
        r = h.ther.filter(function (id) { return s.ther[id] && s.ther[id].st === 2; });
      return { id: h.id, name: h.name, text: h.text, tech: t, ther: r, status: r.length ? 'treated' : t.length ? 'understood' : 'unknown' };
    });
  };
  E.integrityText = function (s) { var v = Math.round(s.lab.integrity == null ? 100 : s.lab.integrity); return v >= 90 ? 'good' : v >= 60 ? 'strained' : 'poor'; };
  function addOp(s, o) { o.id = ++s.lab.opN; s.lab.ops.push(o); return o; }
  function reviewCost(s, round) {
    var r = E.rates(s, 0), f = Math.pow(1.6, round - 1);
    return { knowledge: roundCost(Math.max(10, 60 * Math.max(0, r.knowledge)) * f), coin: roundCost(Math.max(10, 45 * Math.max(0, r.coin)) * f) };
  }
  function maybeReview(s) {
    if (s.played < s.lab.revT || s.lab.ops.some(function (o) { return o.k === 'review'; }) || rnd(s) >= 0.35) return;
    s.lab.revT = s.played + 480;
    addOp(s, { k: 'review', round: 1, text: pick(s, D.LAB.review), cost: reviewCost(s, 1), exp: s.played + 300 });
  }
  E.opAccept = function (s, id) {
    var o = null, i;
    for (i = 0; i < s.lab.ops.length; i++) if (s.lab.ops[i].id === id) o = s.lab.ops[i];
    if (!o || !E.canAfford(s, o.cost)) return false;
    pay(s, o.cost);
    s.lab.ops.splice(s.lab.ops.indexOf(o), 1);
    if (o.k === 'conf') {
      addKnow(s, 300); s.lab.cites += 2;
      s.lab.buffs.push({ r: 'patients', m: 1.5, until: s.played + 600 }); dirty(s);
      E.log(s, 'conf', 'Conference: ' + pick(s, D.LAB.confTalk) + ' Patients ×1.5 for ten minutes; +2 citations.');
      return true;
    }
    if (o.k === 'predatory') {
      s.lab.cites += 3; s.lab.integrity = Math.max(0, s.lab.integrity - D.LAB.integrityCost.predatory);
      E.log(s, 'predatory', pick(s, D.LAB.predatory) + ' Integrity down.');
      return true;
    }
    if (o.k === 'perish') {
      s.lab.cites += 3; s.lab.integrity = Math.max(0, s.lab.integrity - D.LAB.integrityCost.perish);
      E.log(s, 'perish', pick(s, D.LAB.perish) + ' Integrity down.');
      return true;
    }
    if (o.k === 'fudge') {
      var fst = s.ther[o.h], fh = E.therapy(o.h);
      if (!(fst && fh && fst.st === 0)) return true;   // the trial has moved on; nothing to correct
      passStage(s, fh, fst); s.lab.falsified += 1; s.lab.integrity = Math.max(0, s.lab.integrity - D.LAB.integrityCost.fudge);
      E.log(s, 'falsified', pick(s, D.LAB.fudgeDone));
      return true;
    }
    if (o.k === 'grant') {
      if (rnd(s) < 0.55) {
        s.lab.buffs.push({ r: 'coin', m: 2.5, until: s.played + 300 }); dirty(s);
        E.log(s, 'grant', 'Grant: ' + pick(s, D.LAB.grantFunded) + ' Income ×2.5 for five minutes.');
      } else {
        addKnow(s, 20);
        E.log(s, 'grant', 'Grant: ' + pick(s, D.LAB.grantRejected));
      }
    } else if (o.k === 'review') {
      if (rnd(s) < 0.35) {
        addOp(s, { k: 'review', round: o.round + 1, text: pick(s, D.LAB.reviewAgain), cost: reviewCost(s, o.round + 1), exp: s.played + 300 });
      } else {
        var gain = 2 + o.round * 2;
        s.lab.maxRound = Math.max(s.lab.maxRound || 0, o.round);
        s.lab.cites += gain; addKnow(s, 30 * o.round);
        E.log(s, 'review', pick(s, D.LAB.reviewDone) + ' After ' + o.round + ' ' + (o.round === 1 ? 'round' : 'rounds') + ' of review: +' + gain + ' citations when you publish.');
      }
    }
    return true;
  };
  E.opDecline = function (s, id) {
    for (var i = 0; i < s.lab.ops.length; i++) if (s.lab.ops[i].id === id) {
      var o = s.lab.ops.splice(i, 1)[0];
      if (o.k === 'review') E.log(s, 'review', pick(s, D.LAB.reviewRebut));
      if (o.k === 'fudge') E.log(s, 'fail', 'The figure was left as it was. The trial stands as a failure.');
      return true;
    }
    return false;
  };
  var COLD = ['cells', 'celllines', 'enzymes', 'compounds'];
  function labTick(s, dt) {
    var L = s.lab, i;
    // expiries
    for (i = L.ops.length - 1; i >= 0; i--) if (L.ops[i].exp <= s.played) {
      var gone = L.ops.splice(i, 1)[0];
      if (gone.k === 'grant') E.log(s, 'grant', 'The grant deadline passed. There will be another call.');
    }
    var nb = L.buffs.length; L.buffs = L.buffs.filter(function (b) { return b.until > s.played; }); if (L.buffs.length !== nb) dirty(s);
    // grant calls were removed (Nov 2026); clear any left in older saves
    if (L.ops.some(function (o) { return o.k === 'grant'; })) L.ops = L.ops.filter(function (o) { return o.k !== 'grant'; });
    // the −80 freezer
    if ((s.bld.coldstore || s.bld.biorepository || s.bld.autostore)) {
      L.freezeT -= dt;
      if (L.freezeT <= 0) {
        L.freezeT = 1800 + rnd(s) * 1800;
        if (s.bld.alarm) { if (rnd(s) < 0.34) E.log(s, 'freezer', D.LAB.freezerSaved); }
        else {
          var lost = [];
          COLD.forEach(function (r) { if (s.res[r] > 0) { s.res[r] *= 0.65; lost.push(idx.res[r].name.toLowerCase()); } });
          if (lost.length) s.lab.freezes = (s.lab.freezes || 0) + 1;
          if (lost.length) E.log(s, 'freezer', D.LAB.freezer + ' Lost: about a third of the ' + lost.join(', ') + '. A freezer alarm would have caught it.');
        }
      }
    }
    // Barbara McClintock
    if (E.hasCollab(s, 'mcclintock')) {
      L.jumpT -= dt;
      if (L.jumpT <= 0) {
        var J = D.LEGACY.jumpEvery; L.jumpT = J[0] + rnd(s) * (J[1] - J[0]);
        var own = D.BUILDINGS.filter(function (b) { return s.bld[b.id] > 0 && b.max == null; }), top = 0;
        own.forEach(function (b) { if (b.era > top) top = b.era; });
        own = own.filter(function (b) { return b.era === top; });   // the newest kind: a copy worth having
        if (own.length) {
          var b = own[Math.floor(rnd(s) * own.length)];
          s.bld[b.id]++; dirty(s);
          E.log(s, 'jump', pick(s, D.LAB.jumping).replace('{b}', b.name.toLowerCase()).replace('{n}', s.bld[b.id]));
        }
      }
    }
    // posters and papers read at meetings
    var nt = 0; for (var t in s.tech) nt++;
    var na = E.approvedCount(s), P = D.LAB;
    while (L.pt < P.posterTechs.length && nt >= P.posterTechs[L.pt]) { L.pt++; poster(s, nt + ' discoveries'); }
    while (L.ph < P.posterTher.length && na >= P.posterTher[L.ph]) { L.ph++; poster(s, na + ' ' + (na === 1 ? 'therapy' : 'therapies') + ' in practice'); }
  }
  function poster(s, what) {
    var venue = D.LAB.venues[s.era] || D.LAB.venues[0], gain = 1 + Math.floor(s.era / 2);
    s.lab.cites += gain;
    E.log(s, 'poster', (s.era >= 4 ? 'Poster' : 'Paper read') + ' at ' + venue + ': ' + what + '. +' + gain + (gain === 1 ? ' citation' : ' citations') + ' when you publish.');
  }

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
      else if (k === 'capAll') out.push('All storage except coin ×' + f[1]);
      else if (k === 'craft') out.push(idx.res[idx.craft[f[1]].out].name + ' cost ' + Math.round((1 - f[2]) * 100) + '% less to make');
      else if (k === 'click') out.push('Observing ×' + f[1]);
      else if (k === 'clickKn') out.push('Observing also yields knowledge');
      else if (k === 'pop') out.push('Workers arrive ×' + f[1] + ' faster');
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
    D.CRAFTS.forEach(function (c) { if (c.req === t.id) un.push(idx.res[c.out].name); });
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
