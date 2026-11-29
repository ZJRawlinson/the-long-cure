/* The Long Cure Wiki. Every table is built from the game's own data (data.js, tech.js, therapies.js, collab.js, the text
   files and engine.js), so the wiki stays in step with the game. Hand-written prose is limited to explaining mechanics,
   and the numbers inside it are read from the same data wherever the game keeps them. Pages are addressed by #Page_Name,
   items within a page by #Page_Name/item-id. */
(function () {
  'use strict';
  var E = window.Engine, D = window.GameData, L = D.LEGACY, LAB = D.LAB, NB = window.Notebook;
  var S0 = E.newState(0); E.noGate = true;

  // ── helpers
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(x) { return E.fmt(x); }
  function pct(x) { var p = x * 100; return (p < 10 && p > 0 ? p.toFixed(1) : Math.round(p)) + '%'; }
  function era(i) { return D.ERAS[i] || D.ERAS[0]; }
  function eraLink(i) { return '<a href="#Eras/' + i + '">' + esc(era(i).name) + '</a>'; }
  function resName(id) { var r = E.resource(id); return r ? r.name : id; }
  function resLink(id) { return '<a href="#Resources/' + id + '">' + esc(resName(id)) + '</a>'; }
  function techLink(id) { var t = E.tech(id); return t ? '<a href="#Discoveries/' + id + '">' + esc(t.name) + '</a>' : esc(id); }
  function bldLink(id) { var b = E.building(id); return b ? '<a href="#Institutions/' + id + '">' + esc(b.name) + '</a>' : esc(id); }
  function jobLink(id) { var j = E.job(id); return j ? '<a href="#Workers/' + id + '">' + esc(j.name) + '</a>' : esc(id); }
  function costHtml(c) { var o = []; for (var r in c) o.push('<span class="mono">' + fmt(c[r]) + ' ' + resLink(r) + '</span>'); return o.join(', ') || '—'; }   // costs read as in the game: wholly monospaced
  // per second, or per minute / per hour for slow trickles, as in the game
  function perT(x) { var a = Math.abs(x); if (a >= 0.1 || a === 0) return [x, '/s']; if (a * 60 >= 0.1) return [x * 60, '/min']; return [x * 3600, '/h']; }
  function flowHtml(o, unit) { var a = []; for (var r in (o || {})) { var p = unit ? [o[r], unit] : perT(o[r]); a.push('<span class="mono">' + fmt(p[0]) + ' ' + resLink(r) + p[1] + '</span>'); } return a.join(', '); }
  function table(head, rows) {
    return '<div class="scroll"><table class="wikitable"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  function row(id, cells) { return '<tr' + (id ? ' id="' + id + '"' : '') + '>' + cells.map(function (c) { return '<td' + (c && c.n ? ' class="n"' : '') + '>' + (c && c.n ? c.v : c) + '</td>'; }).join('') + '</tr>'; }
  function num(v) { return { n: 1, v: v }; }
  function toc(list) { return '<div class="toc"><b>Contents</b><ol>' + list.map(function (x) { return '<li><a href="#' + x[0] + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ol></div>'; }
  function byEra(list, eraOf) { var o = {}; list.forEach(function (x) { var e = eraOf(x); (o[e] = o[e] || []).push(x); }); return o; }
  function reqOf(x) { return x.req ? techLink(x.req) : '<span class="small">from the start</span>'; }
  function techEra(id) { var t = E.tech(id); return t ? t.era : 0; }

  // indexes of who makes and uses what
  var makes = {}, uses = {};
  function add(o, r, v) { (o[r] = o[r] || []).push(v); }
  D.BUILDINGS.forEach(function (b) { for (var r in (b.out || {})) add(makes, r, bldLink(b.id)); for (r in (b['in'] || {})) add(uses, r, bldLink(b.id)); });
  D.JOBS.forEach(function (j) {
    for (var r in (j.out || {})) add(makes, r, jobLink(j.id));
    for (r in (j['in'] || {})) if (r !== 'coin') add(uses, r, jobLink(j.id));
    if (j.craft) { var c = E.craftDef(j.craft); add(makes, c.out, jobLink(j.id)); }
  });
  D.CRAFTS.forEach(function (c) { add(makes, c.out, '<a href="#Making/' + c.id + '">' + esc(c.name) + '</a>'); for (var r in c.cost) add(uses, r, '<a href="#Making/' + c.id + '">' + esc(c.name) + '</a>'); });

  function bldEffects(b) {
    var p = [], x;
    if (b.out) {
      var made = {}, r0; for (r0 in b.out) if (r0 !== 'patients') made[r0] = b.out[r0];
      if (b.out.patients) p.push('brings in ' + flowHtml({ patients: b.out.patients }));
      if (Object.keys(made).length) p.push('makes ' + flowHtml(made));
    }
    if (b['in']) p.push('uses ' + flowHtml(b['in']));
    if (b.cap) { x = []; for (var r in b.cap) x.push('+' + fmt(b.cap[r]) + ' ' + resLink(r)); p.push('stores ' + x.join(', ')); }
    if (b.house) p.push('houses ' + b.house + (b.house === 1 ? ' worker' : ' workers'));
    if (b.boost) { x = []; for (var j in b.boost) x.push(jobLink(j) + ' +' + Math.round(b.boost[j] * 100) + '%'); p.push('boosts ' + x.join(', ')); }
    if (b.max != null) p.push('at most ' + b.max);
    return p.join('; ');
  }
  function rvText(rv) {
    if (!rv) return '';
    var p = [], k;
    for (k in (rv.res || {})) p.push(fmt(rv.res[k]) + ' ' + resLink(k) + ' held');
    for (k in (rv.made || {})) { var c = E.craftDef(k); p.push(rv.made[k] + ' ' + (c ? resLink(c.out) : esc(k)) + ' made'); }
    for (k in (rv.bld || {})) p.push(rv.bld[k] + ' ' + bldLink(k));
    for (k in (rv.job || {})) p.push(rv.job[k] + ' ' + jobLink(k));
    if (rv.appr) p.push(rv.appr + ' therapies in practice');
    return p.join(', ');
  }
  function groupsHelped(h) {
    var a = [];
    D.TYPES.forEach(function (t) { if (h.fx[t.id] > 0) a.push({ n: t.name, e: h.fx[t.id] }); });
    a.sort(function (x, y) { return y.e - x.e; });
    return a.map(function (x) { return esc(x.n) + ' <span class="small">' + pct(x.e) + '</span>'; }).join(', ');
  }

  // ── pages. Each returns { title, sub, html }.
  var P = {};
  var NAV = [
    ['The game', ['Main_Page', 'Beginners_guide', 'Eras', 'Tips']],
    ['Economy', ['Resources', 'Institutions', 'Workers', 'Making', 'Queue']],
    ['Science and medicine', ['Discoveries', 'Therapies', 'Clinical_trials', 'Landmark_trials', 'Tumour_groups', 'Hallmarks']],
    ['Prestige', ['Publishing', 'Collaborators', 'Endowments', 'Honours']],
    ['Lab life', ['Anomalies', 'Lab_events', 'World_events', 'The_notebook']]
  ];
  var TITLES = { Main_Page: 'Main page', Beginners_guide: 'Beginner’s guide', Clinical_trials: 'Clinical trials', Landmark_trials: 'Landmark trials',
    Tumour_groups: 'Tumour groups', Lab_events: 'Lab events', World_events: 'World events', The_notebook: 'The notebook' };
  function title(k) { return TITLES[k] || k; }

  P.Main_Page = function () {
    var nT = D.TECHS.length, nH = D.THERAPIES.length;
    return { title: 'Welcome to The Long Cure Wiki', html:
      '<p><b>The Long Cure</b> is a text-only incremental game about five centuries of medicine against cancer, from Vesalius’s dissections in Padua in 1543 to a speculative last ward in 2040. ' +
      'Everything before The Frontier is drawn from the historical record; The Frontier is extrapolated from therapies in early trials today.</p>' +
      '<div class="note-box">This wiki is generated from the game’s own data, so it is always up to date with the version beside it. It contains spoilers: hidden discoveries, chance discoveries and hidden honours are listed in full. Spoilers for hidden honours are blurred until you tap them.</div>' +
      '<h2>At a glance</h2><ul>' +
      '<li><a href="#Eras">' + D.ERAS.length + ' eras</a>, <a href="#Discoveries">' + nT + ' discoveries</a>, <a href="#Therapies">' + nH + ' therapies</a></li>' +
      '<li><a href="#Resources">' + D.RES.length + ' resources</a>, <a href="#Institutions">' + D.BUILDINGS.length + ' institutions</a>, <a href="#Workers">' + D.JOBS.length + ' jobs</a>, <a href="#Making">' + D.CRAFTS.length + ' things to make</a></li>' +
      '<li><a href="#Collaborators">' + D.COLLABS.length + ' collaborators</a>, <a href="#Endowments">' + D.ENDOW.length + ' endowments</a>, <a href="#Honours">' + D.HONOURS.length + ' honours</a></li></ul>' +
      '<h2>Where to start</h2><p>New to the game? Read the <a href="#Beginners_guide">Beginner’s guide</a>, then the <a href="#Tips">Tips</a>. Looking something up? Use the search box, or the contents on the left.</p>' +
      '<h2>Pages</h2>' + NAV.map(function (g) { return '<h3>' + esc(g[0]) + '</h3><p>' + g[1].map(function (k) { return '<a href="#' + k + '">' + esc(title(k)) + '</a>'; }).join(' · ') + '</p>'; }).join('') };
  };

  P.Beginners_guide = function () {
    return { title: 'Beginner’s guide', html:
      '<h2>The first minutes</h2><ol>' +
      '<li><b>Observe.</b> Tap Observe on the Work tab to gain ' + resLink('notes') + '. Everything begins with them.</li>' +
      '<li><b>Your first discovery.</b> At ' + fmt(E.techCost(E.tech('fabrica')).notes) + ' observations the Research tab offers ' + techLink('fabrica') + '. It unlocks scholars and prosectors, and the Ledger.</li>' +
      '<li><b>Money and rooms.</b> A ' + bldLink('patron') + ' pays ' + resLink('coin') + '; ' + bldLink('lodgings') + ' house workers. Workers arrive by themselves while there is room and you have any coin, faster the more you already have.</li>' +
      '<li><b>Put people to work.</b> On the Workers tab assign workers to jobs. Workers draw no wages; most jobs turn one resource into another. A job short of an input runs at a fraction of capacity, and says which input is short.</li>' +
      '<li><b>Storage.</b> Most resources have a limit. Anything that costs more than you can store shows “needs storage”: build storage (a ' + bldLink('study') + ', a ' + bldLink('strongbox') + ', later libraries and warehouses).</li></ol>' +
      '<h2>How things appear</h2><ul>' +
      '<li>An institution, a craft or a discovery appears once you hold at least half of each part of its cost (or half of what storage can hold). Once seen it stays.</li>' +
      '<li>Some discoveries are <b>rumours</b>: a ??? with a hint. The hint tells you what to gather, build or make; when you have it, the discovery is revealed. A few are made <b>by chance</b>, free, the moment their conditions hold.</li>' +
      '<li>A discovery marked “opens a new era” moves you into the next one. Each era brings new resources, institutions and jobs.</li></ul>' +
      '<h2>Medicine</h2><p>Discoveries unlock <a href="#Therapies">therapies</a>, which must pass <a href="#Clinical_trials">clinical trials</a> in the Clinic before they are in practice. Each therapy in practice averts a share of deaths in some <a href="#Tumour_groups">tumour groups</a>, and adds ' + pct(E.REPUTATION) + ' to coin income. The goal is the last ward: every tumour group past ' + pct(E.tech('cure').needAll) + '.</p>' +
      '<h2>Later</h2><p>From ' + eraLink(L.publishEra) + ' you can <a href="#Publishing">publish</a> a run for citations, which recruit <a href="#Collaborators">collaborators</a> and buy <a href="#Endowments">endowments</a> that last from run to run.</p>' };
  };

  P.Eras = function () {
    var rows = D.ERAS.map(function (e, i) {
      var opener = D.TECHS.filter(function (t) { return t.opens === i; })[0];
      return row('Eras-' + i, [num(i), '<b>' + esc(e.name) + '</b><span class="who">' + esc(e.span) + '</span>', esc(e.intro),
        opener ? techLink(opener.id) : '<span class="small">the start</span>',
        num(D.TECHS.filter(function (t) { return t.era === i; }).length), num(D.THERAPIES.filter(function (h) { return h.era === i; }).length),
        esc(NB.MEDIA[NB.medium(i)].tab)]);
    });
    return { title: 'Eras', sub: 'The game moves through ' + D.ERAS.length + ' eras. The last, The Frontier, is speculative.',
      html: table(['#', 'Era', 'Introduction', 'Opened by', 'Discoveries', 'Therapies', 'Notebook'], rows) +
        '<p>Era cost scales (multipliers on knowledge costs of discoveries): <span class="mono">' + E.balance().tech.map(function (x) { return x.toFixed(2); }).join(' · ') + '</span>.</p>' };
  };

  P.Resources = function () {
    var rows = D.RES.map(function (r) {
      return row('Resources-' + r.id, ['<b>' + esc(r.name) + '</b>' + (r.crafted ? '<span class="tag">made</span>' : ''), eraLink(r.era),
        r.cap == null ? '<span class="small">no limit</span>' : num(fmt(r.cap)), (makes[r.id] || []).join(', ') || '—', (uses[r.id] || []).join(', ') || '—']);
    });
    return { title: 'Resources', sub: 'Base storage is before any storage building or discovery.',
      html: table(['Resource', 'Era', 'Base storage', 'Made by', 'Used by'], rows) +
        '<p>Discoveries and therapies also cost resources; see <a href="#Discoveries">Discoveries</a> and <a href="#Clinical_trials">Clinical trials</a>.</p>' };
  };

  P.Institutions = function () {
    var g = byEra(D.BUILDINGS, function (b) { return b.era; }), h = [toc(Object.keys(g).map(function (e) { return ['Institutions/era' + e, era(+e).name]; }))];
    Object.keys(g).forEach(function (e) {
      h.push('<h2 id="Institutions-era' + e + '">' + esc(era(+e).name) + '</h2>');
      h.push(table(['Institution', 'Unlocked by', 'First costs', 'Each further', 'Effects'], g[e].map(function (b) {
        return row('Institutions-' + b.id, ['<b>' + esc(b.name) + '</b><span class="who">' + esc(b.text) + '</span>', reqOf(b) + (b.needAny ? '<span class="who">and one of ' + b.needAny.map(bldLink).join(', ') + '</span>' : ''),
          costHtml(E.buildingCost(S0, b)), num(b.ratio === 1 ? '—' : '×' + b.ratio), bldEffects(b)]);
      })));
    });
    return { title: 'Institutions', sub: 'Buildings, endowments and contracts. Each one bought raises the price of the next by its ratio.', html: h.join('') };
  };

  P.Workers = function () {
    var g = byEra(D.JOBS, function (j) { return j.req ? techEra(j.req) : j.era; }), h = [];
    Object.keys(g).forEach(function (e) {
      h.push('<h2>' + esc(era(+e).name) + '</h2>');
      h.push(table(['Job', 'Unlocked by', 'Each worker makes', 'Each worker uses'], g[e].map(function (j) {
        var ins = j['in'] || {};
        var c = j.craft ? E.craftDef(j.craft) : null;
        var prev = E.jobFrom(j.id), lineage = (prev ? '<span class="who">Evolves from ' + jobLink(prev.id) + '.</span>' : '') + (j.next ? '<span class="who">Evolves into ' + jobLink(j.next) + '.</span>' : '') + (j.until != null ? '<span class="who">No longer needed after ' + eraLink(j.until) + '.</span>' : '');
        return row('Workers-' + j.id, ['<b>' + esc(j.name) + '</b><span class="who">' + esc(j.text) + '</span>' + lineage, reqOf(j),
          c ? (function () { var p = perT(j.rate); return '<span class="mono">' + fmt(p[0]) + '</span> ' + resLink(c.out) + p[1]; })() + ', paying its <a href="#Making/' + c.id + '">making cost</a>' : flowHtml(j.out),
          flowHtml(ins) || '—']);
      })));
    });
    return { title: 'Workers', sub: 'Workers arrive while you have housing to spare and any coin at all; the more you have, the faster they come.', html: h.join('') };
  };

  P.Making = function () {
    var rows = D.CRAFTS.map(function (c) {
      var Lr = c.learn;
      return row('Making-' + c.id, ['<b>' + esc(c.name) + '</b><span class="who">' + esc(c.text) + '</span>', resLink(c.out), reqOf(c), costHtml(c.cost),
        Lr ? 'falls to ' + pct(Lr.floor) + ' of the first<span class="who">×(1 + made/' + Lr.k + ')<sup>−' + Lr.b + '</sup></span>' : '—']);
    });
    return { title: 'Making', sub: 'Crafted resources are made by hand on the Work tab, or by craft jobs on the Workers tab. They are never limited by storage.',
      html: table(['Make', 'Gives', 'Unlocked by', 'First costs', 'Learning curve'], rows) +
        '<p>Every unit made makes the next cheaper, down to a floor: cost = first cost × max(floor, (1 + made ÷ k)<sup>−b</sup>). Some discoveries cut costs further.</p>' };
  };

  P.Queue = function () {
    return { title: 'Queue', html: '<p>Discoveries and institutions you cannot yet afford can be queued with the button under them. Queued items are bought in order, as soon as each can be afforded, including while you are away. Tap a queued item’s button again, or Remove in the queue list, to take it off.</p>' +
      '<h2>Slots</h2><ul><li>1 slot to begin with.</li>' + E.QUEUE_ERAS.map(function (e) { return '<li>+1 on reaching ' + eraLink(e) + '.</li>'; }).join('') +
      E.QUEUE_PUBS.map(function (n) { return '<li>+1 at your ' + n + (n === 2 ? 'nd' : 'th') + ' publication.</li>'; }).join('') + '</ul>' +
      '<p>An item that can no longer be bought (already owned, or at its limit) is dropped. Items behind an unaffordable one wait their turn.</p>' };
  };

  P.Discoveries = function () {
    var g = byEra(D.TECHS, function (t) { return t.era; }), h = [toc(Object.keys(g).map(function (e) { return ['Discoveries/era' + e, era(+e).name]; }))];
    Object.keys(g).forEach(function (e) {
      h.push('<h2 id="Discoveries-era' + e + '">' + esc(era(+e).name) + '</h2>');
      h.push(table(['Year', 'Discovery', 'Costs', 'Requires', 'Effects', 'First published in'], g[e].slice().sort(function (a, b) { return a.year - b.year; }).map(function (t) {
        var tx = E.techText(t.id), tags = '';
        if (t.big) tags += '<span class="tag">major</span>';
        if (t.auto) tags += '<span class="tag">by chance</span>';
        if (t.spec) tags += '<span class="tag spec">speculative</span>';
        if (t.win) tags += '<span class="tag spec">ends the game</span>';
        var req = t.req.map(techLink).join(', ');
        var cond = [];
        if (t.rv) cond.push('revealed by ' + rvText(t.rv) + (t.hint ? '<span class="who">Hint: “' + esc(t.hint) + '”</span>' : ''));
        if (t.needApproved) cond.push(t.needApproved + ' therapies in practice');
        if (t.needTher) cond.push(t.needTher.map(function (id) { var h = D.THERAPIES.filter(function (x) { return x.id === id; })[0]; return h ? esc(h.name) : id; }).join(' and ') + ' in practice');
        if (t.needAll) cond.push('every tumour group past ' + pct(t.needAll));
        return row('Discoveries-' + t.id, [num(t.year), '<b>' + esc(t.name) + '</b>' + tags + (tx.who ? '<span class="who">' + esc(tx.who) + '</span>' : '') + (tx.text ? '<span class="small">' + esc(tx.text) + '</span>' : ''),
          t.auto ? '<span class="small">free</span>' : costHtml(E.techCost(t)), (req || '—') + (cond.length ? cond.map(function (c) { return '<span class="who">' + c + '</span>'; }).join('') : ''), esc(E.effectText(t)) || '—', esc((D.REFS || {})[t.id] || '—')]);
      })));
    });
    return { title: 'Discoveries', sub: 'Costs shown are without collaborators. Watson and Crick together make the double helix cost no knowledge.', html: h.join('') };
  };

  P.Therapies = function () {
    var g = byEra(D.THERAPIES, function (h) { return h.era; }), h = [toc(Object.keys(g).map(function (e) { return ['Therapies/era' + e, era(+e).name]; }))];
    Object.keys(g).forEach(function (e) {
      h.push('<h2 id="Therapies-era' + e + '">' + esc(era(+e).name) + '</h2>');
      h.push(table(['Year', 'Therapy', 'Unlocked by', 'Deaths averted, by group', 'Trial'], g[e].slice().sort(function (a, b) { return a.year - b.year; }).map(function (x) {
        var tx = E.therapyText(x.id);
        return row('Therapies-' + x.id, [num(x.year), '<b>' + esc(x.name) + '</b>' + (x.spec ? '<span class="tag spec">speculative</span>' : '') + (tx.text ? '<span class="small">' + esc(tx.text) + '</span>' : ''),
          techLink(x.req), groupsHelped(x), (x.trial ? '<b>' + esc(x.trial) + '</b><br>' : '') + '<span class="small">weight ' + x.w + (x.p ? ', success ' + pct(x.p) : '') + '</span>']);
      })));
    });
    return { title: 'Therapies', sub: 'Each therapy in practice removes its share of the remaining deaths in each group it helps: averted = 1 − Π(1 − share).', html: h.join('') };
  };

  P.Clinical_trials = function () {
    var T = D.TRIALS, rows = D.ERAS.map(function (e, i) {
      return row('', [esc(e.name), num(T.stages(i)), T.names[T.stages(i)].join(' → '), num(fmt(T.setup[i])), num(fmt(T.perPt[i])), num((function () { var p = perT(T.enrol[i]); return fmt(p[0]) + p[1]; })())]);
    });
    return { title: 'Clinical trials', html:
      '<p>A therapy must pass every stage of its trial in the Clinic before it is in practice. Trials draw patients from your pool and cost coin to open and per patient enrolled; some therapies also need supplies per patient.</p>' +
      '<h2>By era</h2>' + table(['Era', 'Stages', 'Stage names', 'Setup coin × weight', 'Coin per patient', 'Most enrolled'], rows) +
      '<h2>Sample size and power</h2><p>Each stage offers three sizes, powered by the game’s current estimate of the effect to ' + T.targets.map(pct).join(', ') + '. The true effect is never shown: a bigger trial is likelier to succeed but costs more patients and time. Better trial designs (from the <a href="#Discoveries">discoveries</a> that lower noise, shrink trials, raise enrolment or add trial slots) make every trial cheaper. A first-in-human Phase I is a small safety study that succeeds ' + pct(T.phase1P) + ' of the time.</p>' +
      '<h2>Failure</h2><p>A failed stage is not wasted: it gives knowledge, and the estimate of the effect is revised, so the next attempt is sized better.</p>' +
      '<h2>Reputation</h2><p>Every therapy in practice adds ' + pct(E.REPUTATION) + ' to coin income.</p>' };
  };

  P.Landmark_trials = function () {
    var list = D.THERAPIES.filter(function (h) { return h.trial; }).sort(function (a, b) { return a.year - b.year; });
    return { title: 'Landmark trials', sub: 'Therapies adopted on the strength of a named trial. They are listed in the Ledger as you adopt them.',
      html: table(['Year', 'Trial', 'Therapy', 'What it showed'], list.map(function (h) {
        return row('', [num(h.year), '<b>' + esc(h.trial) + '</b>', '<a href="#Therapies/' + h.id + '">' + esc(h.name) + '</a>', '<span class="small">' + esc(E.therapyText(h.id).text) + '</span>']);
      })) };
  };

  P.Hallmarks = function () {
    var h = [toc(D.HALLMARKS.map(function (x) { return ['Hallmarks/' + x.id, x.name]; }))];
    D.HALLMARKS.forEach(function (x) {
      h.push('<h2 id="Hallmarks-' + x.id + '">' + esc(x.name) + '</h2><p>' + esc(x.text) + '</p>');
      h.push(table(['Discoveries', 'Therapies'], [row('', [
        x.tech.map(function (id) { return techLink(id); }).join('<br>') || '—',
        x.ther.map(function (id) { return '<a href="#Therapies/' + id + '">' + esc(E.therapy(id).name) + '</a>'; }).join('<br>') || '—'])]));
    });
    return { title: 'The hallmarks of cancer', sub: 'Hanahan and Weinberg\u2019s ten hallmarks (Cell, 2000; updated 2011). In the Ledger each has its own section, showing whether this run has understood or treated it.', html: h.join('') };
  };
  P.Tumour_groups = function () {
    return { title: 'Tumour groups', sub: 'The Ledger tells these apart once you have made the discovery that distinguishes them. Share of burden is a game abstraction.',
      html: table(['Group', 'Share of deaths', 'Therapies that help', 'NHS information'], D.TYPES.map(function (t) {
        var hs = D.THERAPIES.filter(function (h) { return h.fx[t.id] > 0; });
        return row('', ['<b>' + esc(t.name) + '</b>', num(t.w + '%'), num(hs.length), ((D.NHS || {})[t.id] || []).map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.name) + ' ↗</a>'; }).join('<br>')]);
      })) + '<p>The goal: every group past ' + pct(E.tech('cure').needAll) + ' for ' + techLink('cure') + '.</p>' };
  };

  P.Publishing = function () {
    return { title: 'Publishing', html:
      '<p>From ' + eraLink(L.publishEra) + ' onwards (or after a win) a run can be written up from the notebook tab. Publishing ends the run: you begin again in 1543 with a new notebook. You keep your citations, collaborators, endowments, honours and title.</p>' +
      '<h2>Citations</h2><p>A publication earns</p><p class="mono">(3 × era² + 1.5 × therapies in practice + 250 × deaths averted² + 150 if you won + bonus) × credit × ' + (L.citeMult || 1) + '</p>' +
      '<ul><li><b>Bonus</b>: citations from posters and papers at milestones, and from satisfying Reviewer 2 (see <a href="#Lab_events">Lab events</a>).</li>' +
      '<li><b>Credit</b>: 1, or ' + L.franklinCredit + ' with Rosalind Franklin (unless her grudge applies).</li></ul>' +
      '<p>The formula rewards going further: a run written up in ' + eraLink(L.publishEra) + ' earns a few dozen; a win, well over a thousand.</p>' +
      '<h2>Collaborator slots</h2><p>' + L.slots + ' slots; ' + L.slotsAfterWin + ' once you have won, or from your ' + L.slotsAfterPubs + 'rd publication. You choose who comes along each time you publish.</p>' +
      '<h2>Titles</h2><ul>' + L.titles.map(function (t) { return '<li>' + esc(t.title) + ' after ' + t.pubs + ' publications</li>'; }).join('') + '</ul>' +
      '<h2>Records</h2><p>The notebook keeps your runs, fastest win, most-cited paper and furthest year.</p>' };
  };

  P.Collaborators = function () {
    return { title: 'Collaborators', sub: 'Recruited once with citations, kept for good; choose who comes on each run when you publish.',
      html: table(['Collaborator', 'Cost', 'Perk', 'Rivalry'], D.COLLABS.map(function (c) {
        return row('Collaborators-' + c.id, ['<b>' + esc(c.name) + '</b><span class="who">' + esc(c.life) + '</span><span class="small">' + esc(c.bio || '') + '</span>', num(c.cost),
          '<b>' + esc(c.short) + '</b><br>' + esc(c.text), c.rival ? 'Will not share a lab with ' + c.rival.map(function (r) { return esc(E.collab(r).name); }).join(' and ') + (c.grudge ? ' together.<span class="small"> ' + esc(c.grudge) + '</span>' : '.') : '—']);
      })) + '<p>Kary Mullis can amplify: ' + D.MULLIS_RES.map(resLink).join(', ') + '.</p>' };
  };

  P.Endowments = function () {
    return { title: 'Endowments', sub: 'Permanent upgrades bought with banked citations in the notebook tab. Each level costs more than the last.',
      html: table(['Endowment', 'Effect', 'Levels', 'Cost of each level', 'Total'], D.ENDOW.map(function (e) {
        var cs = [], tot = 0; for (var l = 0; l < e.max; l++) { var c = Math.round(e.base * Math.pow(e.grow, l)); cs.push(c); tot += c; }
        return row('', ['<b>' + esc(e.name) + '</b>', esc(e.text), num(e.max), '<span class="mono">' + cs.join(', ') + '</span>', num(tot)]);
      })) };
  };

  P.Honours = function () {
    return { title: 'Honours', sub: 'Each honour is earned once and kept for good, worth ' + D.HONOUR_CITES + ' citations. Hidden honours show as ??? in the game; their names here are blurred until tapped.',
      html: table(['Honour', 'How to earn it', 'Hidden'], D.HONOURS.map(function (h) {
        var name = esc(h.name), how = esc(h.text);
        if (h.hidden) { name = '<span class="spoiler" data-spoil>' + name + '</span>'; how = '<span class="spoiler" data-spoil>' + how + '</span>'; }
        return row('', ['<b>' + name + '</b>', how, h.hidden ? 'yes' : '']);
      })) };
  };

  P.Anomalies = function () {
    var A = D.ANOMALY, b = [], k;
    for (k in A.boost) b.push(bldLink(k) + ' +' + Math.round(A.boost[k] * 100) + '% each');
    for (k in A.techBoost) b.push(techLink(k) + ' \u00d7' + A.techBoost[k]);
    return { title: 'Anomalies', sub: 'A rare resource, like the alicorns of other idle games: results that do not fit.',
      html: '<p>From ' + eraLink(A.era) + ' on, an anomaly arrives about once every ' + E.fmtTime(A.every) + ' of play, including while you are away. The rate rises with: ' + b.join(', ') + ' (facilities by half at most). They are never capped in storage.</p>' +
        '<p>' + esc(A.first) + '</p>' +
        '<h2>Insights</h2><p>Spent in the Research tab. Each insight lasts the rest of the run; the last can be bought again and again.</p>' +
        table(['Insight', 'Cost', 'Effect'], D.INSIGHTS.map(function (x) { return row('', ['<b>' + esc(x.name) + '</b>' + (x.repeat ? '<span class="tag">repeatable</span>' : ''), num(x.cost), esc(x.text)]); })) +
        '<h2>At publication</h2><p>Each unspent anomaly is worth ' + A.cites + ' citations, before the publication multiplier.</p>' };
  };
  P.Lab_events = function () {
    return { title: 'Lab events', html:
      '<h2>Reviewer 2</h2><p>After a trial stage succeeds there is a 35% chance (at most once every eight minutes) that Reviewer 2 asks for one more experiment, costing knowledge and coin. Do it, and 35% of the time there are further comments, at 1.6 times the cost. When the paper is finally accepted you gain knowledge, and 2 + 2 × rounds citations for your next publication. Rebut, and nothing is gained.</p>' +
      '<h2>The −80 freezer</h2><p>Once you own a ' + bldLink('coldstore') + ', ' + bldLink('biorepository') + ' or ' + bldLink('autostore') + ', the freezer fails every 30 to 60 minutes, losing about a third of your ' + ['cells', 'celllines', 'enzymes', 'compounds'].map(resLink).join(', ') + '. A ' + bldLink('alarm') + ' prevents it.</p>' +
      '<h2>Posters and papers</h2><p>At ' + LAB.posterTechs.join(', ') + ' discoveries, and at ' + LAB.posterTher.join(', ') + ' therapies in practice, you present your work: papers read at meetings before ' + eraLink(4) + ', posters after. Each is worth 1 + ⌊era ÷ 2⌋ citations at your next publication. Venues, by era: ' + LAB.venues.map(esc).join('; ') + '.</p>' };
  };

  P.World_events = function () {
    var ev = D.TEXT.events.slice().sort(function (a, b) { return a.year - b.year; });
    return { title: 'World events', sub: 'Every four to nine minutes a piece of news from the current era arrives (or from an earlier one, once those are used up), with a burst of about 45 seconds’ knowledge.',
      html: table(['Year', 'Era', 'News'], ev.map(function (e) { return row('', [num(e.year), eraLink(e.era), esc(e.text)]); })) };
  };

  P.The_notebook = function () {
    var m = NB.MEDIA;
    return { title: 'The notebook', html: '<p>The notebook tab is your own record of the work. Its medium changes with the era:</p><ul>' +
      Object.keys(m).map(function (k) { return '<li><b>' + esc(m[k].tab) + '</b> from ' + eraLink(m[k].from) + '.</li>'; }).join('') + '</ul>' +
      '<p>It holds the prevailing theory (with the ones it replaced), the count of deaths averted, tumour groups (tap one for NHS information), known causes, the hallmarks, therapies in practice and landmark trials, collaborators, publication, endowments, honours and records. On each day of the year that matches a dated moment in the game’s history, opening the game shows it.</p>' };
  };

  P.Tips = function () {
    return { title: 'Tips', html: '<ul>' +
      '<li>Follow the hints. Rumours tell you exactly what to gather; the discovery behind them is often the key to the era.</li>' +
      '<li>Watch for “needs storage”. A discovery you can never afford usually means a storage building, not more waiting.</li>' +
      '<li>Converters run at the rate of their scarcest input. If a job says it is short of something, add a worker to the job that makes it.</li>' +
      '<li>Craft early. Every unit made makes the next cheaper, so making a few lenses or sections early saves a great deal later.</li>' +
      '<li>Use the <a href="#Queue">queue</a> before you put the game down: queued items are bought while you are away.</li>' +
      '<li>Trials: the Standard size is a good default. A failed stage revises the estimate, so the next attempt is better sized.</li>' +
      '<li>Your first publication need not wait for a win: a run written up in ' + eraLink(L.publishEra) + ' buys a first collaborator. Later runs earn far more.</li>' +
      '<li>Good first collaborators: Gregor Mendel (cheap head start), Tu Youyou (strong all game), Watson and Crick together (strong in the second half).</li>' +
      '<li>Buy a ' + bldLink('alarm') + ' as soon as you own a cold store.</li></ul>' };
  };

  // ── search
  var INDEX = [];
  function idx(page, anchor, name, text) { INDEX.push({ page: page, a: anchor, name: name, t: (name + ' ' + (text || '')).toLowerCase() }); }
  NAV.forEach(function (g) { g[1].forEach(function (k) { idx(k, '', title(k), ''); }); });
  D.RES.forEach(function (r) { idx('Resources', r.id, r.name, 'resource'); });
  D.BUILDINGS.forEach(function (b) { idx('Institutions', b.id, b.name, b.text); });
  D.JOBS.forEach(function (j) { idx('Workers', j.id, j.name, j.text); });
  D.CRAFTS.forEach(function (c) { idx('Making', c.id, c.name, c.text); });
  D.TECHS.forEach(function (t) { var x = E.techText(t.id); idx('Discoveries', t.id, t.name, x.who + ' ' + x.text + ' ' + (t.hint || '')); });
  D.THERAPIES.forEach(function (h) { idx('Therapies', h.id, h.name, (h.trial || '') + ' ' + E.therapyText(h.id).text); });
  D.COLLABS.forEach(function (c) { idx('Collaborators', c.id, c.name, c.short + ' ' + c.text + ' ' + (c.bio || '')); });
  function search(q) {
    q = q.trim().toLowerCase(); if (!q) return null;
    var words = q.split(/\s+/), hits = INDEX.filter(function (x) { return words.every(function (w) { return x.t.indexOf(w) >= 0; }); });
    function score(x) { var n = x.name.toLowerCase(); return n.indexOf(q) === 0 ? 3 : n.indexOf(q) >= 0 ? 2 : words.every(function (w) { return n.indexOf(w) >= 0; }) ? 1 : 0; }
    hits.sort(function (a, b) { return score(b) - score(a); });
    return { title: 'Search results', sub: hits.length + ' result' + (hits.length === 1 ? '' : 's') + ' for “' + esc(q) + '”',
      html: '<ul class="results">' + hits.slice(0, 80).map(function (x) { return '<li><a href="#' + x.page + (x.a ? '/' + x.a : '') + '">' + esc(x.name) + '</a> <span class="small">' + esc(title(x.page)) + '</span></li>'; }).join('') + '</ul>' };
  }

  // ── rendering
  var nav = document.getElementById('w-nav'), page = document.getElementById('w-page'), box = document.getElementById('w-search'), btn = document.getElementById('w-nav-btn');
  nav.innerHTML = NAV.map(function (g) { return '<h3>' + esc(g[0]) + '</h3>' + g[1].map(function (k) { return '<a href="#' + k + '" data-p="' + k + '">' + esc(title(k)) + '</a>'; }).join(''); }).join('');
  function render() {
    var h = decodeURIComponent(location.hash.slice(1)) || 'Main_Page', parts = h.split('/'), k = parts[0], item = parts[1];
    var pg = P[k] ? P[k]() : { title: 'No such page', html: '<p>There is no page called “' + esc(k) + '”. Try the <a href="#Main_Page">Main page</a>.</p>' };
    document.title = (k === 'Main_Page' ? '' : pg.title + ' — ') + 'The Long Cure Wiki';
    page.innerHTML = '<h1>' + esc(pg.title) + '</h1>' + (pg.sub ? '<p class="sub">' + pg.sub + '</p>' : '<p class="sub">From The Long Cure Wiki</p>') + pg.html +
      '<p class="foot">Generated from the game’s data. Everything before The Frontier is drawn from the historical record; The Frontier is speculation. Deaths averted are a game abstraction. This is a game, not medical advice.</p>';
    var links = nav.querySelectorAll('a'); for (var i = 0; i < links.length; i++) links[i].className = links[i].getAttribute('data-p') === k ? 'on' : '';
    nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
    var target = item ? document.getElementById(k + '-' + item) : null;
    var old = page.querySelector('.hl'); if (old) old.classList.remove('hl');
    if (target) { target.classList.add('hl'); target.scrollIntoView({ block: 'center' }); } else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  box.addEventListener('input', function () { var r = search(box.value); if (!r) { render(); return; } page.innerHTML = '<h1>' + r.title + '</h1><p class="sub">' + r.sub + '</p>' + r.html; });
  box.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = page.querySelector('.results a'); if (a) { location.hash = a.getAttribute('href'); box.value = ''; } } });
  btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  page.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('[data-spoil]'); if (s) s.classList.add('shown');
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) render();   // re-highlight the same item
  });
  render();
})();
