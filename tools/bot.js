/* The Long Cure — a greedy headless player, for balance checks. Not clever: it buys what it can afford, keeps staff
   busy, runs trials and answers requests. Useful for comparing runs (with and without a collaborator), not for absolute
   play times; a person plays better early on and worse overnight.
   Times reported are wall-clock: time online plus time away (--offline is the share of each day spent away).
   Usage: node tools/bot.js [--team curie,fleming] [--mullis glass] [--days 20] [--clicks 1] [--seed 7] [--offline 0.5] [--quiet] */
'use strict';
var E = require('../engine.js'), D = E.data;
E.noGate = true;

function args() {
  var a = process.argv.slice(2), o = { team: [], days: 20, clicks: 1, seed: 7, mullis: 'reagents', quiet: false, offline: 0, mendel: false };
  for (var i = 0; i < a.length; i++) {
    if (a[i] === '--team') o.team = a[++i].split(',').filter(Boolean);
    else if (a[i] === '--days') o.days = +a[++i];
    else if (a[i] === '--clicks') o.clicks = +a[++i];
    else if (a[i] === '--seed') o.seed = +a[++i];
    else if (a[i] === '--mullis') o.mullis = a[++i];
    else if (a[i] === '--offline') o.offline = +a[++i];
    else if (a[i] === '--quiet') o.quiet = true;
  }
  return o;
}

/* What the next technologies still need of each resource. */
function needs(s) {
  var need = {};
  D.TECHS.forEach(function (t) {
    if (s.tech[t.id] || t.era > s.era) return;
    var c = E.techCost(t, s);
    for (var r in c) need[r] = Math.max(need[r] || 0, c[r]);
  });
  return need;
}
function craftAll(s, need) {
  D.CRAFTS.forEach(function (c) {
    if (!E.craftVisible(s, c)) return;
    var want = (need[c.out] || 0) + 5;
    var guard = 0;
    while (s.res[c.out] < want && guard++ < 200) if (!E.craft(s, c.id, 1)) break;
  });
}
function buyTechs(s) {
  var open = E.availableTechs(s).filter(function (t) { return !E.techBlocked(s, t); });
  open.sort(function (a, b) { return (E.techCost(a, s).knowledge || 0) - (E.techCost(b, s).knowledge || 0); });
  var bought = 0;
  open.forEach(function (t) { if (E.buyTech(s, t.id)) bought++; });
  return bought;
}
function buyBuildings(s, need) {
  var caps = E.caps(s), overCap = {};
  for (var r in need) if (need[r] > caps[r]) overCap[r] = 1;
  if (s.res.coin >= caps.coin * 0.98) overCap.coin = 1;   // coin piling up at its limit: more storage
  var list = D.BUILDINGS.filter(function (b) { return E.buildingVisible(s, b) && !E.buildingMaxed(s, b); });
  for (var pass = 0; pass < 3; pass++) {
    list.forEach(function (b) {
      var c = E.buildingCost(s, b), ok = true, capHelp = b.cap && Object.keys(b.cap).some(function (x) { return overCap[x]; });
      for (var r in c) {
        var share = r === 'knowledge' ? 0.2 : (capHelp || b.house) ? 1 : 0.5;
        if (c[r] > s.res[r] * share) ok = false;
      }
      if (ok) E.buyBuilding(s, b.id);
    });
  }
}
function assignStaff(s, need) {
  for (var id in s.jobs) s.jobs[id] = 0;
  var caps = E.caps(s), jobs = D.JOBS.filter(function (j) { return E.jobVisible(s, j); }), w = {}, tot = 0;
  jobs.forEach(function (j) {
    var v = 1;
    if (j.craft) {
      var c = E.craftDef(j.craft);
      v = (need[c.out] || 0) > s.res[c.out] ? 2.5 : 0.2;
      Object.keys(c.cost).forEach(function (r) { if (caps[r] !== Infinity && s.res[r] < caps[r] * 0.1) v *= 0.02; });   // an ingredient has run dry: let it build up
    } else {
      var outs = Object.keys(j.out || {}), full = outs.every(function (r) { return s.res[r] >= caps[r] * 0.98; });
      if (full) v = 0.1;
      if ((j.out || {}).knowledge) v *= 3;
      if ((j.out || {}).coin) v *= 2;
      outs.forEach(function (r) { if ((need[r] || 0) > s.res[r]) v *= 1.5; });
      // a person would not set staff to eat what the next discovery needs
      Object.keys(j['in'] || {}).forEach(function (r) { if ((need[r] || 0) > s.res[r]) v *= 0.15; });
    }
    // later-era jobs are worth more: they are what the current era is built on
    var era = j.req ? E.tech(j.req).era : j.era;
    v *= 1 + Math.max(0, era - s.era + 3) * 0.5;
    w[j.id] = v; tot += v;
  });
  var staff = Math.floor(s.pop), left = staff;
  jobs.sort(function (a, b) { return w[b.id] - w[a.id]; });
  jobs.forEach(function (j) { var k = Math.floor(staff * w[j.id] / tot); k = Math.min(k, left); s.jobs[j.id] = k; left -= k; });
  for (var i = 0; left > 0 && jobs.length; i++, left--) s.jobs[jobs[i % jobs.length].id]++;
  E.dirty(s);
}
function runTrials(s) {
  var slots = E.mods(s).slots;
  D.THERAPIES.forEach(function (h) {
    if (E.runningTrials(s) >= slots) return;
    if (!E.therapyVisible(s, h)) return;
    var st = s.ther[h.id]; if (st && st.st !== 0) return;
    E.startTrial(s, h.id, 1);
  });
}
function answer(s) {
  E.ops(s).slice().forEach(function (o) {
    var ok = true; for (var r in o.cost) if (o.cost[r] > s.res[r] * 0.4) ok = false;
    if (ok) E.opAccept(s, o.id); else if (o.k === 'review') E.opDecline(s, o.id);
  });
}

function play(o) {
  var legacy = E.newLegacy();
  o.team.forEach(function (id) { legacy.rec[id] = 1; });
  legacy.team = o.team.slice(); legacy.mullis = o.mullis;
  if (o.team.indexOf('mendel') >= 0) legacy.mendel = D.TECHS.filter(function (t) { return t.era === 0 && t.opens == null; }).map(function (t) { return t.id; });
  var s = E.newState(o.seed * 7919, legacy);
  var dt = 5, end = o.days * 86400, eraAt = [0], next = 0, lastEra = 0, decide = 0, online = 0, wall = 0;
  while (s.played < end && !s.won) {
    // a crude day: online for a stretch, then away (credited by E.offline, as when the app is closed)
    if (o.offline > 0 && online > 3600) { var away = 3600 * o.offline / (1 - o.offline); E.offline(s, away); wall += away; online = 0; }
    var clicks = Math.round(o.clicks * dt * (s.era === 0 ? 1 : 0.3));
    for (var c = 0; c < clicks; c++) E.observe(s);
    E.tick(s, dt); online += dt; wall += dt;
    if (s.played >= decide) {
      decide = s.played + 20;
      var need = needs(s);
      craftAll(s, need);
      while (buyTechs(s)) {}
      buyBuildings(s, need);
      assignStaff(s, need);
      runTrials(s);
      answer(s);
    }
    if (s.era !== lastEra) { for (var e = lastEra + 1; e <= s.era; e++) eraAt[e] = wall; lastEra = s.era; }
    if (!o.quiet && s.played >= next) { next += 86400; }
  }
  return { s: s, eraAt: eraAt, won: s.won, played: wall, game: s.played, surv: E.survival(s).overall, approved: E.approvedCount(s), cites: E.citations(s).total };
}

if (require.main === module) {
  var o = args(), t0 = Date.now(), r = play(o);
  var h = function (x) { return x == null ? '-' : (x / 3600).toFixed(1) + 'h'; };
  console.log('team=' + (o.team.join(',') || 'none') + ' seed=' + o.seed + ' won=' + r.won + ' played=' + h(r.played) +
    ' eras=' + r.eraAt.map(h).join(' ') + ' approved=' + r.approved + ' surv=' + (r.surv * 100).toFixed(1) + '% cites=' + r.cites +
    ' pop=' + Math.floor(r.s.pop) + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + 's)');
}
module.exports = play;
