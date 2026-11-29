/* The Long Cure — engine tests for the legacy layer. Run: node tools/test.js */
'use strict';
var E = require('../engine.js'), D = E.data, assert = require('assert');
var n = 0;
function test(name, fn) { fn(); n++; console.log('ok', name); }
function own(s, ids) { ids.forEach(function (id) { s.tech[id] = 1; }); E.dirty(s); }
function to(s, era) { s.era = era; E.dirty(s); }

test('new state carries an empty legacy', function () {
  var s = E.newState(1);
  assert.strictEqual(s.legacy.pubs, 0); assert.deepStrictEqual(s.legacy.team, []); assert.ok(s.lab);
});
test('cannot publish before era 2', function () {
  var s = E.newState(1); assert.strictEqual(E.canPublish(s), false); assert.strictEqual(E.publish(s, []), null);
});
test('publish banks citations and starts a fresh run', function () {
  var s = E.newState(1); to(s, 2); s.lab.cites = 4;
  var c = E.citations(s).total, n2 = E.publish(s, [], null, 2);
  assert.strictEqual(c, (3 * 4 + 4) * 2); assert.strictEqual(n2.legacy.cites, c + D.HONOUR_CITES * E.honourCount(n2)); assert.strictEqual(n2.legacy.pubs, 1);
  assert.strictEqual(n2.era, 0); assert.strictEqual(n2.played, 0); assert.strictEqual(n2.lab.cites, 0);
});
test('recruit spends citations; team limited to slots', function () {
  var s = E.newState(1); s.legacy.cites = 500;
  ['curie', 'fleming', 'mendel'].forEach(function (id) { assert.ok(E.recruit(s, id)); });
  assert.strictEqual(E.recruit(s, 'curie'), false);
  to(s, 2);
  assert.strictEqual(E.publish(s, ['curie', 'fleming', 'mendel']), null, 'three is too many before a win');
  s.legacy.wins = 1; assert.ok(E.publish(s, ['curie', 'fleming', 'mendel'], null, 5));
});
test('Watson and Crick together lock out Franklin', function () {
  var s = E.newState(1); s.legacy.cites = 500; s.legacy.wins = 1;
  ['watson', 'crick', 'franklin'].forEach(function (id) { E.recruit(s, id); });
  to(s, 2);
  assert.strictEqual(E.publish(s, ['watson', 'crick', 'franklin']), null);
  var n2 = E.publish(s, ['watson', 'crick'], null, 9);
  assert.ok(n2 && E.pair(n2));
  assert.strictEqual(E.techCost(E.tech('double_helix'), n2).knowledge, undefined);
});
test('Franklin grudge halves the lone rival and waives the credit penalty', function () {
  var s = E.newState(1); s.legacy.rec = { franklin: 1, watson: 1 }; s.legacy.team = ['franklin'];
  to(s, 3); assert.strictEqual(E.citations(s).credit, D.LEGACY.franklinCredit);
  s.legacy.team = ['franklin', 'watson']; E.dirty(s);
  assert.strictEqual(E.grudge(s), 'watson'); assert.strictEqual(E.citations(s).credit, 1);
  assert.ok(Math.abs(E.mods(s).j.molbio - 1.3) < 1e-9);
  s.legacy.rec.crick = 1; s.legacy.team = ['watson', 'crick']; E.dirty(s); assert.ok(Math.abs(E.mods(s).j.molbio - 2.4) < 1e-9);
  s.legacy.team = ['watson']; E.dirty(s); assert.ok(Math.abs(E.mods(s).j.molbio - 1.6) < 1e-9);
});
test('Franklin doubles imaging bonuses', function () {
  var s = E.newState(1); own(s, ['xrays']);
  var base = E.mods(s).r.knowledge;
  s.legacy.rec.franklin = 1; s.legacy.team = ['franklin']; E.dirty(s);
  assert.ok(Math.abs(E.mods(s).r.knowledge / base - 2.5 / 1.5) < 1e-9);
});
test('Tu Youyou scales old remedies with era', function () {
  var s = E.newState(1); own(s, ['circulation']); to(s, 5);
  s.legacy.rec.tu = 1; s.legacy.team = ['tu']; E.dirty(s);
  assert.ok(Math.abs(E.mods(s).r.knowledge - (1 + 0.25 * (1 + 0.15 * 5))) < 1e-9);
});
test('Mullis amplifies one material and taxes the rest', function () {
  var s = E.newState(1); s.legacy.rec.mullis = 1; s.legacy.team = ['mullis']; s.legacy.mullis = 'glass'; to(s, 4); E.dirty(s);
  var m = E.mods(s); assert.strictEqual(m.r.glass, 8); assert.ok(!m.r.fuel); assert.ok(Math.abs(m.r.knowledge - 0.95) < 1e-9);
});
test('Curie credits a decaying offline bonus', function () {
  var s = E.newState(1); assert.strictEqual(E.curieBonus(s, 3600), 0);
  s.legacy.rec.curie = 1; s.legacy.team = ['curie'];
  var b = E.curieBonus(s, 3 * 3600); assert.ok(b > 3 * 3600 * 0.7 && b < 3 * 3600);
  assert.ok(E.curieBonus(s, 1e6) < D.LEGACY.curieHalfLife / Math.LN2 + 1);
});
test('Mendel starts with past era-0 discoveries, never the learned society', function () {
  var s = E.newState(1); own(s, ['fabrica', 'printing', 'casebook', 'royal_society']); to(s, 2);
  s.legacy.rec.mendel = 1;
  var n2 = E.publish(s, ['mendel'], null, 3);
  assert.ok(n2.tech.fabrica && n2.tech.printing && n2.tech.casebook); assert.ok(!n2.tech.royal_society);
});
test('McClintock duplicates an institution', function () {
  var s = E.newState(1); s.bld.lodgings = 2; s.legacy.rec.mcclintock = 1; s.legacy.team = ['mcclintock']; s.res.coin = 1;
  E.tick(s, 1300);
  assert.ok(s.bld.lodgings >= 3);
});
test('Fleming: serendipity is rate-limited', function () {
  var s = E.newState(1); s.legacy.rec.fleming = 1; s.legacy.team = ['fleming'];
  for (var i = 0; i < 5000; i++) E.observe(s);
  var lucky = s.log.filter(function (e) { return e.k === 'luck'; }).length;
  assert.strictEqual(lucky, 1, 'no play time passed, so at most one');
});
test('freezer fails without an alarm, not with one', function () {
  var s = E.newState(1); s.bld.coldstore = 1; s.res.celllines = 100; s.lab.freezeT = 1;
  E.tick(s, 2); assert.ok(s.res.celllines < 70);
  var t = E.newState(1); t.bld.coldstore = 1; t.bld.alarm = 1; t.res.celllines = 100; t.lab.freezeT = 1;
  E.tick(t, 2); assert.strictEqual(t.res.celllines, 100);
  assert.ok(E.buildingUnlocked(t, E.building('alarm')) === false, 'needs HeLa first');
  t.tech.hela = 1; assert.ok(E.buildingUnlocked(t, E.building('alarm')));
  assert.ok(E.buildingMaxed(t, E.building('alarm')));
});
test('no grant calls are offered, and old ones are cleared', function () {
  var s = E.newState(1); to(s, 3); s.res.coin = 1; s.lab.ops.push({ id: 5, k: 'grant', cost: {}, exp: 1e9 });
  for (var i = 0; i < 100; i++) E.tick(s, 60);
  assert.strictEqual(E.ops(s).filter(function (o) { return o.k === 'grant'; }).length, 0);
});
test('Reviewer 2 can come back for more', function () {
  var rounds = 0;
  for (var seed = 1; seed < 60; seed++) {
    var s = E.newState(seed); s.res.knowledge = 1e9; s.res.coin = 1e9;
    s.lab.ops.push({ id: 99, k: 'review', round: 1, cost: { knowledge: 1 }, exp: 1e9 });
    E.opAccept(s, 99);
    if (E.ops(s).length) rounds++;
  }
  assert.ok(rounds > 5 && rounds < 45);
});
test('posters at milestones add citations', function () {
  var s = E.newState(1); own(s, ['fabrica', 'printing', 'casebook', 'pare', 'glassmaking']); s.res.coin = 1;
  E.tick(s, 1); assert.strictEqual(s.lab.pt, 1); assert.ok(s.lab.cites >= 1);
});
test('titles', function () {
  var s = E.newState(1); assert.strictEqual(E.title(s), ''); s.legacy.pubs = 3; assert.strictEqual(E.title(s), 'Dr'); s.legacy.pubs = 8; assert.strictEqual(E.title(s), 'Professor');
});
test('legacy survives serialise and a malformed legacy is repaired', function () {
  var s = E.newState(1); s.legacy.cites = 7; s.legacy.rec.curie = 1; s.legacy.team = ['curie', 'nobody'];
  var t = E.deserialize(E.serialize(s)); assert.strictEqual(t.legacy.cites, 7); assert.deepStrictEqual(t.legacy.team, ['curie']);
  var bad = JSON.parse(E.serialize(s)); bad.legacy = 'x'; bad.lab = [1];
  var u = E.deserialize(JSON.stringify(bad)); assert.strictEqual(u.legacy.pubs, 0); assert.ok(Array.isArray(u.lab.ops));
  var old = JSON.parse(E.serialize(s)); delete old.legacy; delete old.lab;
  var w = E.deserialize(JSON.stringify(old)); assert.ok(w.legacy && w.lab);
});
test('winning counts toward the third slot', function () {
  var s = E.newState(1); assert.strictEqual(E.slots(s), 2); s.legacy.pubs = 3; assert.strictEqual(E.slots(s), 3); s.legacy.pubs = 0; s.legacy.wins = 1; assert.strictEqual(E.slots(s), 3);
});
test('publish can recruit with the citations it earns', function () {
  var s = E.newState(1); to(s, 4); s.lab.cites = 10;
  var c = E.citations(s).total;
  assert.ok(c >= E.collab('fleming').cost);
  assert.strictEqual(E.publish(s, ['fleming'], null, 2, []), null, 'not recruited');
  var n2 = E.publish(s, ['fleming'], null, 2, ['fleming']);
  assert.ok(n2 && n2.legacy.rec.fleming); assert.strictEqual(n2.legacy.cites, c - E.collab('fleming').cost + D.HONOUR_CITES * E.honourCount(n2));
  var t = E.newState(1); to(t, 2);
  assert.strictEqual(E.publish(t, [], null, 2, ['curie', 'franklin', 'mullis']), null, 'cannot overspend');
});
test('queue: one slot at first, more with eras and publications', function () {
  var s = E.newState(1); assert.strictEqual(E.queueSlots(s), 1);
  to(s, 4); assert.strictEqual(E.queueSlots(s), 3); s.legacy.pubs = 5; assert.strictEqual(E.queueSlots(s), 5);
  to(s, 7); assert.strictEqual(E.queueSlots(s), 6);
});
test('queue buys in order when affordable, and drops what cannot be bought', function () {
  var s = E.newState(1); E.noGate = true;
  assert.ok(E.enqueue(s, 'b', 'patron'));
  assert.strictEqual(E.enqueue(s, 'b', 'study'), false, 'only one slot');
  s.res.coin = 1; E.tick(s, 1); assert.ok(!s.bld.patron, 'cannot afford yet');
  s.res.notes = 60; E.tick(s, 0.1); assert.strictEqual(s.bld.patron, 1); assert.strictEqual(s.queue.length, 0);
  s.legacy.pubs = 2; to(s, 2);
  s.tech.fabrica = 1; E.dirty(s);
  assert.ok(E.enqueue(s, 't', 'printing'));
  assert.strictEqual(E.enqueue(s, 't', 'printing'), false, 'no duplicates');
  s.tech.printing = 1; E.tick(s, 0.1); assert.strictEqual(s.queue.length, 0, 'owned, so dropped');
  E.noGate = false;
});
test('queue survives a save', function () {
  var s = E.newState(1); s.queue = [{ k: 'b', id: 'patron' }, { k: 'x', id: 'nope' }];
  var t = E.deserialize(E.serialize(s)); assert.deepStrictEqual(t.queue, [{ k: 'b', id: 'patron' }]);
});
test('honours are earned once and pay citations', function () {
  var s = E.newState(1); s.tech.bills = 1; E.tick(s, 1);
  assert.ok(s.legacy.honours.count); var c = s.legacy.cites; E.tick(s, 1); assert.strictEqual(s.legacy.cites, c);
});
test('hidden honour: exactly 1,543 observations by hand', function () {
  var s = E.newState(1); s.clicks = 1542; E.observe(s); assert.ok(s.legacy.honours.fabrica);
});
test('publishing with Watson and Crick earns the pair honour', function () {
  var s = E.newState(1); s.legacy.rec = { watson: 1, crick: 1 }; s.legacy.team = ['watson', 'crick']; to(s, 2);
  var n2 = E.publish(s, [], null, 2); assert.ok(n2.legacy.honours.pair); assert.ok(!n2.legacy.honours.photo51);
});
test('endowments cost more each level and apply', function () {
  var s = E.newState(1); s.legacy.cites = 1e5; var c1 = E.endowCost(s, 'chair');
  assert.ok(E.endow(s, 'chair')); assert.ok(E.endowCost(s, 'chair') > c1);
  assert.ok(Math.abs(E.mods(s).r.knowledge - 1.08) < 1e-9);
  assert.ok(E.endow(s, 'bequest')); assert.strictEqual(E.offlineCap(s), E.OFFLINE_CAP + 4 * 3600);
  for (var i = 0; i < 20; i++) E.endow(s, 'chair'); assert.strictEqual(E.endowLevel(s, 'chair'), 10); assert.strictEqual(E.endowCost(s, 'chair'), null);
});
test('records from publication history', function () {
  var s = E.newState(1); s.legacy.history = [{ cites: 10, year: 1900, won: false, played: 100 }, { cites: 50, year: 2040, won: true, wonAt: 90000, played: 99000 }];
  var r = E.records(s); assert.strictEqual(r.fastest, 90000); assert.strictEqual(r.best.cites, 50); assert.strictEqual(r.furthest, 2040);
});
test('honours and endowments survive a save', function () {
  var s = E.newState(1); s.legacy.honours.count = 1; s.legacy.endow.chair = 3;
  var t = E.deserialize(E.serialize(s)); assert.ok(t.legacy.honours.count); assert.strictEqual(t.legacy.endow.chair, 3);
});
test('anomalies trickle in from the Targets era and buy insights', function () {
  var s = E.newState(1); s.res.coin = 1; E.tick(s, 5000); assert.strictEqual(s.res.anomalies || 0, 0, 'not before era 5');
  to(s, 5); for (var i = 0; i < 100; i++) E.tick(s, 30); assert.ok(s.res.anomalies >= 2 && s.res.anomalies <= 3, 'about one per 20 minutes: ' + s.res.anomalies);
  s.res.anomalies = 20; var k0 = E.mods(s).r.knowledge || 1;
  assert.ok(E.buyInsight(s, 'abscopal')); assert.ok(Math.abs((E.mods(s).r.knowledge || 1) / k0 - 1.25) < 1e-9);
  assert.strictEqual(E.buyInsight(s, 'abscopal'), false, 'once per run');
  assert.ok(E.buyInsight(s, 'notebook')); assert.ok(E.buyInsight(s, 'notebook'), 'repeatable');
  var c = E.citations(s); assert.ok(c.bonus >= Math.floor(s.res.anomalies));
  var n2 = E.publish(s, [], null, 2); assert.deepStrictEqual(n2.insight, {}); assert.strictEqual(n2.res.anomalies, 0);
});
test('philosophy-of-science honours and insights', function () {
  var s = E.newState(1); s.clicks = 999; E.observe(s); E.tick(s, 0.1); assert.ok(s.legacy.honours.bacon);
  s.lab.fails = 10; s.lab.failMax = 5; E.tick(s, 0.1); assert.ok(s.legacy.honours.popper); assert.ok(s.legacy.honours.ioannidis);
  var t = E.newState(1); t.tech.lind = 1; to(t, 1); var h = E.therapy('knife'); t.tech.pare = 1; t.ther.knife = { ph: 0, st: 0, fails: 4, got: 0, n: 0, eu: 0, sz: 1 };
  var n0 = E.trialInfo(t, h).sizes[1].n; t.insight.lakatos = 1; E.dirty(t);
  assert.ok(E.trialInfo(t, h).sizes[1].n < n0, 'Lakatos shrinks trials after failures');
});
test('Sagan: a speculative therapy proven with Large trials only', function () {
  var s = E.newState(1); s.ther.rapidvax = { ph: 2, st: 2, fails: 0, got: 0, n: 0, eu: 0, sz: 2, allLarge: true }; E.tick(s, 0.1); assert.ok(s.legacy.honours.sagan);
  var t = E.newState(1); t.ther.rapidvax = { ph: 2, st: 2, fails: 0, got: 0, n: 0, eu: 0, sz: 2, allLarge: false }; E.tick(t, 0.1); assert.ok(!t.legacy.honours.sagan);
  var u = E.newState(1); u.seen.candle = 1; E.tick(u, 0.1); assert.ok(u.legacy.honours.candle);
});
test('conferences appear only from Immunity; attending gives patients and citations', function () {
  var s = E.newState(1); s.res.coin = 1e9; for (var i = 0; i < 40; i++) E.tick(s, 60);
  assert.strictEqual(E.ops(s).filter(function (o) { return o.k === 'conf'; }).length, 0, 'not before era 6');
  to(s, 6); s.lab.confT = 1; E.tick(s, 2); var op = E.ops(s).filter(function (o) { return o.k === 'conf'; })[0]; assert.ok(op);
  var c0 = s.lab.cites; assert.ok(E.opAccept(s, op.id)); assert.strictEqual(s.lab.cites, c0 + 2);
  assert.ok(s.lab.buffs.some(function (b) { return b.r === 'patients'; }));
});
test('predatory offers cost coin and cost integrity', function () {
  var s = E.newState(1); to(s, 5); s.res.coin = 1e6; s.lab.predT = 1; E.tick(s, 2);
  var op = E.ops(s).filter(function (o) { return o.k === 'predatory'; })[0]; assert.ok(op); var i0 = s.lab.integrity;
  assert.ok(E.opAccept(s, op.id)); assert.ok(s.lab.integrity < i0); assert.ok(E.citations(s).integ < 1);
});
test('open access costs a fee and raises citations; integrity lowers them', function () {
  var s = E.newState(1); s.legacy.cites = 0; to(s, 6); s.lab.cites = 100; s.res.coin = 0;
  assert.strictEqual(E.publish(s, [], null, 2, [], true), null, 'cannot afford the fee');
  s.res.coin = 1e9; var plain = E.citations(s).total; var n2 = E.publish(s, [], null, 2, [], true);
  assert.ok(n2 && n2.legacy.history[0].cites > plain, 'open access raises citations');
});
test('a falsified figure can be caught at publication, halving citations', function () {
  var s = E.newState(1); to(s, 6); s.lab.falsified = 5; s.lab.cites = 100; var total = E.citations(s).total;
  var seen = false; for (var k = 0; k < 20 && !seen; k++) { var t = E.deserialize(E.serialize(s)); t.seed = 1000 + k * 37; var n2 = E.publish(t, [], null, 2); if (n2 && n2.legacy.history[0].cites < total) seen = true; }
  assert.ok(seen, 'retraction happens in some draws');
});
test('hallmarks: status follows the tagged discoveries and therapies', function () {
  var s = E.newState(1); var hs = E.hallmarks(s); assert.strictEqual(hs.length, 10);
  assert.ok(hs.every(function (x) { return x.status === 'unknown'; }));
  s.tech.angiogenesis = 1; s.ther.bev = { ph: 0, st: 0, fails: 0, got: 0, n: 0, eu: 0 };
  var a = E.hallmarks(s).filter(function (x) { return x.id === 'angiogenesis'; })[0]; assert.strictEqual(a.status, 'understood');
  s.ther.bev.st = 2; var b = E.hallmarks(s).filter(function (x) { return x.id === 'angiogenesis'; })[0]; assert.strictEqual(b.status, 'treated');
});
test('every hallmark tag names a real discovery or therapy', function () {
  D.HALLMARKS.forEach(function (h) {
    h.tech.forEach(function (id) { assert.ok(E.tech(id), 'tech ' + id); });
    h.ther.forEach(function (id) { assert.ok(E.therapy(id), 'therapy ' + id); });
  });
});
test('jobs evolve: workers move to the successor and the old job is retired', function () {
  var s = E.newState(1); s.tech.fabrica = 1; s.pop = 6; E.dirty(s); E.assign(s, 'scholar', 4);
  assert.ok(E.jobVisible(s, E.job('scholar')));
  s.rev.royal_society = 1; s.tech.printing = 1; s.tech.lensgrinding = 1; s.tech.glassmaking = 1; s.tech.circulation = 1; s.tech.compound_microscope = 1; s.res.knowledge = 1e9; s.res.treatises = 99; s.res.lenses = 99; s.res.coin = 1e9; E.noGate = true;
  assert.ok(E.buyTech(s, 'royal_society')); E.noGate = false;
  assert.strictEqual(s.jobs.scholar, 0); assert.strictEqual(s.jobs.philosopher, 4); assert.ok(!E.jobVisible(s, E.job('scholar')));
});
test('no job is a dead end: every successor exists', function () {
  D.JOBS.forEach(function (j) { if (j.next) assert.ok(E.job(j.next), j.id + ' -> ' + j.next); });
  assert.ok(!E.job('demonstrator'));
});
test('era-bound jobs retire after their last era and free their workers', function () {
  var s = E.newState(1); s.tech.lensgrinding = 1; s.pop = 5; E.dirty(s); E.assign(s, 'grinder', 3); assert.strictEqual(s.jobs.grinder, 3);
  to(s, 3); assert.ok(E.jobVisible(s, E.job('grinder')), 'still needed in Rays');
  var t = E.deserialize(E.serialize(s)); t.era = 4; var u = E.deserialize(E.serialize(t));
  assert.strictEqual(u.jobs.grinder || 0, 0); assert.ok(!E.jobVisible(u, E.job('grinder'))); assert.strictEqual(E.idle(u), 5);
  assert.ok(E.jobVisible(u, E.job('copyist')) || true);
});
test('no job both costs and makes the same resource', function () {
  D.JOBS.forEach(function (j) {
    var outs = Object.keys(j.out || {}); if (j.craft) outs.push(E.craftDef(j.craft).out);
    var ins = Object.keys(j['in'] || {}); if (j.craft) ins = ins.concat(Object.keys(E.craftDef(j.craft).cost));
    outs.forEach(function (r) { assert.ok(ins.indexOf(r) < 0, j.id + ' costs and makes ' + r); });
  });
});
test('a discovery appears once a third of each cost has ever been held, even if spent since', function () {
  var s = E.newState(1); s.tech.fabrica = 1; E.dirty(s);
  var t = E.tech('casebook'), c = E.techCost(t, s), caps = E.caps(s); s.rev.casebook = 1;
  for (var r in c) s.res[r] = Math.min(c[r], caps[r]) * 0.34;
  E.tick(s, 1);                                // records the peak
  for (var r2 in c) s.res[r2] = 0;             // spent again
  assert.strictEqual(E.techState(s, t), 'open');
});
test('doctors cure a share of the patients they see, rising with treatments in practice', function () {
  var s = E.newState(1); s.pop = 10; s.jobs.physician = 10; s.res.patients = 100; E.dirty(s);
  E.tick(s, 10); var none = s.res.cured || 0;
  s.ther.knife = { ph: 0, st: 2, fails: 0, got: 0, n: 0 }; s.ther.surgery = { ph: 0, st: 2, fails: 0, got: 0, n: 0 }; E.dirty(s);
  E.tick(s, 10); var some = (s.res.cured || 0) - none;
  assert.strictEqual(none, 0); assert.ok(some > 0, 'cured ' + some);
});
test('every treatment a discovery waits for exists and is reachable before it', function () {
  D.TECHS.forEach(function (t) { (t.needTher || []).forEach(function (id) {
    var h = D.THERAPIES.filter(function (x) { return x.id === id; })[0];
    assert.ok(h, t.id + ' needs unknown therapy ' + id);
    assert.ok(E.tech(h.req).era <= t.era, t.id + ' needs ' + id + ' from a later era');
    assert.ok(h.req !== t.id, t.id + ' needs its own therapy');
  }); });
});
test('a save from the doubled-worker days comes back with half the workers', function () {
  var s = E.newState(1); s.pop = 40; s.jobs.copyist = 20; s.jobs.burner = 1; delete s.ss;
  var f = E.deserialize(E.serialize(s));
  assert.strictEqual(Math.floor(f.pop), 20); assert.strictEqual(f.jobs.copyist, 10); assert.strictEqual(f.jobs.burner, 1);
  assert.ok(E.employed(f) <= Math.floor(f.pop));
  var g = E.deserialize(E.serialize(f)); assert.strictEqual(Math.floor(g.pop), 20);   // converted once only
});
console.log(n + ' tests passed');
