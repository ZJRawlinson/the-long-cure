/* The Long Cure — user interface v2. Plain DOM, no dependencies; talks only to window.Engine and window.GameData.
   Render discipline: a panel's DOM is rebuilt only when its structure signature changes, never between touchstart and
   click; everything else is updated in place (text, classes, hidden, disabled). Descendants of buttons ignore pointer
   events (style.css), so the touch target is always the button itself. */
(function () {
  'use strict';
  var E = window.Engine, D = window.GameData, doc = document;
  var VERSION = '2.1';
  var SAVE_KEY = 'longcure.save.v1';   // unchanged on purpose: existing saves are found and migrated by Engine.deserialize
  var TABS = [
    { id: 'work', name: 'Work' }, { id: 'staff', name: 'Workers' }, { id: 'research', name: 'Research' },
    { id: 'clinic', name: 'Clinic' }, { id: 'ledger', name: 'Ledger' }, { id: 'journal', name: 'Journal' }
  ];
  var LEDGER_LINES = {
    spread: 'How it kills: mostly by spreading. Cells leave the first tumour and grow where the soil suits them.',
    stage: 'Stage is now recorded at diagnosis: size of the tumour, lymph nodes involved, distant spread.',
    hallmarks: 'Hallmarks: self-sufficient growth signals; insensitivity to anti-growth signals; evasion of cell death; limitless replication; sustained angiogenesis; invasion and metastasis.',
    signatures: 'Signatures read in tumour genomes: tobacco, ultraviolet light, APOBEC enzymes, faulty DNA repair, age.'
  };
  var DEFAULT_THEORY = 'Cancer is an excess of black bile (Galen, second century).';
  var WHOLE = { patients: 1 };
  var SIZE_NAMES = ['Small', 'Standard', 'Large'];
  var LAB_KINDS = { luck: 1, jump: 1, grant: 1, review: 1, freezer: 1, poster: 1, pub: 1, honour: 1, anomaly: 1, conf: 1, predatory: 1, perish: 1, falsified: 1, retraction: 1 };
  var NB = window.Notebook;
  var DESIGN_FX = { sigma: 1, enrol: 1, nmult: 1, slot: 1, auto: 1, p1: 1, bio: 1 };
  var BG = { light: '#f5f1e8', dark: '#151412' };   // must match --paper in style.css

  function $(id) { return doc.getElementById(id); }
  if (!E || !D || !D.TECHS || !D.THERAPIES || !D.JOBS || !E.flows) {
    var pw = $('p-work');
    if (pw) pw.textContent = 'The game files did not load. Check that data.js, tech.js, therapies.js and engine.js sit beside this page.';
    return;
  }

  // ── session state (nothing here is saved; the save is exactly Engine.serialize(state))
  var state = null;
  var active = 'work';
  var lastTick = Date.now(), lastSave = Date.now(), lastLog = null, savedAt = 0, storageOk = true;
  var lastEra = 0, lastPop = 0;
  var flags = {};                 // tab id -> something arrived while the tab was closed
  var open = { disc: false, practice: false };
  var scrollPos = {};
  var sigs = {}, refs = {};       // per panel: structure signature and element references
  var press = { down: false, at: 0, until: 0 };
  var modalQueue = [], modalNow = null;
  var menu = null;
  var toastTimer = null;
  var el = {};
  // developer fast-forward (hidden from players): on with ?dev or #dev in the URL, or after five taps on the version line
  var DEV_KEY = 'longcure.dev', DEV_SPEEDS = [1, 10, 100, 1000], DEV_MAX_STEP = 5;
  var dev = { on: false, speed: 1, taps: 0 };

  // ── small helpers
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;';
    });
  }
  function setText(node, s) { if (node && node._t !== s) { node.textContent = s; node._t = s; } }
  function setHtml(node, s) { if (node && node._h !== s) { node.innerHTML = s; node._h = s; } }
  function setHidden(node, hide) { hide = !!hide; if (node && node.hidden !== hide) node.hidden = hide; }
  function setDisabled(node, off) { off = !!off; if (node && node.disabled !== off) node.disabled = off; }
  function setClass(node, cls, on) { on = !!on; if (node && node.classList.contains(cls) !== on) node.classList.toggle(cls, on); }
  function rep(ch, n) { var s = ''; while (n-- > 0) s += ch; return s; }
  function bar(frac, n) {
    frac = Math.max(0, Math.min(1, frac || 0));
    // drawn, not typed: block characters come from fallback fonts on iOS and leave seams
    // one element, filled by a gradient: no inner box, so no sub-pixel gaps between fill and frame
    return '<span class="bar-in" style="width:' + Math.round(7.2 * n) + 'px;background-image:linear-gradient(90deg,var(--accent) ' + (frac * 100).toFixed(1) + '%,transparent 0)"></span>';
  }
  function pct(frac) { var p = frac * 100; return (p > 0 && p < 10 ? p.toFixed(1) : String(Math.round(p))) + '%'; }
  function fields(root) {
    var out = {}, list = root.querySelectorAll('[data-f]');
    for (var i = 0; i < list.length; i++) out[list[i].getAttribute('data-f')] = list[i];
    return out;
  }
  function anyKey(o) { for (var k in o) return true; return false; }
  function lcFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function plural(n, one, many) { return n === 1 ? one : many; }
  function joinAnd(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }

  // Resource names in running text: lower-case the first letter unless the name starts with an acronym ("mRNA").
  function lc(id) {
    var r = E.resource(id), n = r ? r.name : id, c2 = n.charAt(1);
    if (/[A-Z]/.test(c2)) return n;
    return lcFirst(n);
  }
  // A resource name in its colour. Every place a resource is named goes through rn() or a cost part.
  function rn(id, text) { return '<span class="rn rc-' + esc(id) + '">' + esc(text == null ? lc(id) : text) + '</span>'; }
  function fmtSmall(x) {
    var a = Math.abs(x);
    if (a > 0 && a < 0.001 && a >= 1e-7) return (x < 0 ? '-' : '') + a.toFixed(7).replace(/0+$/, '');
    return E.fmt(x);
  }
  function fmtRes(id, x) { return WHOLE[id] ? E.fmtInt(x) : E.fmt(x); }
  function logText(t) { return String(t).replace(/^\d{3,4}s?: /, '').replace(/\bphase (i{1,3})\b/g, function (m, r) { return 'phase ' + r.toUpperCase(); }); }
  // a rate in the unit that reads best: per second, per minute or per hour for slow trickles
  function perT(x) { var a = Math.abs(x); if (a >= 0.1 || a === 0) return [fmtSmall(x), '/s']; if (a * 60 >= 0.1) return [fmtSmall(x * 60), '/min']; return [fmtSmall(x * 3600), '/h']; }
  function rateOf(x, name) { var p = perT(x); return p[0] + ' ' + name + p[1]; }   // '1.5 case records/min'
  function rateNum(x) { var p = perT(x); return p[0] + p[1]; }                     // '1.5/min'
  function flowHtml(o, sign) { // {res: perSecond} -> ['+0.5 coal/s', ...]
    var out = [];
    for (var r in o) if (o[r] > 0) out.push(sign + rateOf(o[r], rn(r)));
    return out;
  }

  // ── resource colours: one hue per resource, lightness adjusted per theme until WCAG contrast >= 4.5:1
  function hslRgb(h, s, l) {
    s /= 100; l /= 100;
    var a = s * Math.min(l, 1 - l);
    function f(n) { var k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }
    return [f(0), f(8), f(4)];
  }
  function hexRgb(x) { return [1, 3, 5].map(function (i) { return parseInt(x.substr(i, 2), 16) / 255; }); }
  function luminance(c) {
    var v = c.map(function (x) { return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function contrast(a, b) { var x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function resColour(hue, dark) {
    var bg = hexRgb(dark ? BG.dark : BG.light), s = dark ? 60 : 55, l = dark ? 70 : 32, step = dark ? 1 : -1;
    while (contrast(hslRgb(hue, s, l), bg) < 4.6 && l > 0 && l < 100) l += step;
    return 'hsl(' + hue + ', ' + s + '%, ' + l + '%)';
  }
  var COLOURS = {};
  function installColours() {
    var light = [], dark = [];
    D.RES.forEach(function (r) {
      var h = typeof r.hue === 'number' ? r.hue : 30;
      COLOURS[r.id] = { light: resColour(h, false), dark: resColour(h, true) };
      light.push('.rc-' + r.id + ' { color: ' + COLOURS[r.id].light + '; }');
      dark.push('  .rc-' + r.id + ' { color: ' + COLOURS[r.id].dark + '; }');
    });
    var st = doc.createElement('style');
    st.id = 'res-colours';
    st.textContent = light.join('\n') + '\n@media (prefers-color-scheme: dark) {\n' + dark.join('\n') + '\n}\n';
    doc.head.appendChild(st);
  }

  // ── costs. A cost is drawn as one span per resource ("part"); the spans are made once with the structure and then
  //    only their text and class change. Parts the player cannot afford get class "short" and a leading ✗; parts that
  //    exceed storage get class "over" and the words "exceeds storage". Affordable parts keep their resource colour.
  function costSkel(cost) {
    var h = [], first = true;
    var keys = Object.keys(cost);
    // each part keeps its comma, and a part never breaks inside: lines wrap only between parts
    keys.forEach(function (r, i) { h.push('<span class="cpw"><span class="cp rc-' + esc(r) + '" data-cp="' + esc(r) + '"></span>' + (i < keys.length - 1 ? ',' : '') + '</span>' + (i < keys.length - 1 ? ' ' : '')); });
    void first;
    return h.join('');
  }
  function partsOf(node) {
    var o = {}, list = node ? node.querySelectorAll('[data-cp]') : [];
    for (var i = 0; i < list.length; i++) o[list[i].getAttribute('data-cp')] = list[i];
    return o;
  }
  function paintParts(parts, items) { // items: [{r, need, short, over, cap}]
    var out = { short: [], over: [], caps: {} };
    items.forEach(function (p) {
      var node = parts[p.r]; if (!node) return;
      var cls = 'cp rc-' + p.r + (p.over ? ' over' : p.short ? ' short' : '');
      var txt = fmtRes(p.r, p.need) + ' ' + lc(p.r);   // over storage: marked by style; the line below says how much fits
      setText(node, txt);
      if (node.className !== cls) node.className = cls;
      if (p.over) { out.over.push(p.r); out.caps[p.r] = p.cap; } else if (p.short) out.short.push(p.r);
    });
    return out;
  }
  function paintCost(parts, cost) {
    var caps = E.caps(state);
    return paintParts(parts, E.costParts(state, cost).map(function (p) {
      // overCap only matters while the part is short: with enough in hand the cost is payable whatever the storage.
      return { r: p.r, need: p.need, short: p.short, over: p.short && p.overCap, cap: caps[p.r] };
    }));
  }
  function eta(cost, rates) { // seconds until affordable at current rates; 0 = now, Infinity = never
    var worst = 0, caps = E.caps(state);
    for (var r in cost) {
      var lack = cost[r] - (state.res[r] || 0);
      if (lack > 1e-9) {
        if (cost[r] > caps[r] + 1e-9) return Infinity;
        var rt = rates[r] || 0;
        if (!(rt > 1e-12)) return Infinity;
        worst = Math.max(worst, lack / rt);
      }
    }
    return worst;
  }
  function etaText(sec) { return sec === Infinity ? '' : 'in ' + E.fmtTime(Math.max(1, Math.ceil(sec))); }
  function whyShort(cost, rates, painted) {
    if (painted.over.length) return 'Storage holds only ' + joinAnd(painted.over.map(function (r) { return E.fmt(painted.caps[r]) + ' ' + lc(r); })) + '.';
    var w = eta(cost, rates);
    return w === Infinity ? 'No income of ' + joinAnd(painted.short.map(lc)) + ' yet.' : 'Affordable ' + etaText(w) + '.';
  }

  // ── base64 of UTF-8 (the save contains dashes and accents)
  function b64encode(str) {
    return window.btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (m, p) { return String.fromCharCode(parseInt(p, 16)); }));
  }
  function b64decode(b64) {
    var bin = window.atob(b64), out = '';
    for (var i = 0; i < bin.length; i++) { var c = bin.charCodeAt(i).toString(16); out += '%' + (c.length < 2 ? '0' : '') + c; }
    return decodeURIComponent(out);
  }

  // ── storage (may be unavailable, e.g. private browsing)
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del: function (k) { try { window.localStorage.removeItem(k); return true; } catch (e) { return false; } }
  };

  // ── save validation. Engine.deserialize repairs many malformed fields silently (an unknown era is clamped, a broken
  //    journal emptied, an impossible trial state reset); a pasted save with such damage is rejected here instead.
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function isNum(x) { return typeof x === 'number' && isFinite(x); }
  function checkRaw(o) {
    var k, i;
    if (!isObj(o) || !isObj(o.res)) return 'not a save';
    if ('log' in o && !Array.isArray(o.log)) return 'bad journal';
    if ('era' in o && (!isNum(o.era) || o.era % 1 !== 0 || o.era < 0 || o.era >= D.ERAS.length)) return 'unknown era';
    if ('played' in o && (!isNum(o.played) || o.played < 0)) return 'bad play time';
    var objs = ['bld', 'tech', 'ther', 'seen', 'ev', 'jobs', 'made', 'rev'];
    for (i = 0; i < objs.length; i++) if (objs[i] in o && !isObj(o[objs[i]])) return 'bad ' + objs[i];
    for (k in (o.ther || {})) { var st = o.ther[k]; if (!isObj(st) || (st.st !== 0 && st.st !== 1 && st.st !== 2)) return 'bad trial record'; }
    for (k in (o.bld || {})) if (!isNum(o.bld[k]) || o.bld[k] < 0) return 'bad institution count';
    if (Array.isArray(o.log)) for (i = 0; i < o.log.length; i++) if (!isObj(o.log[i]) || typeof o.log[i].t !== 'string') return 'bad journal entry';
    return '';
  }
  function checkState(s) {
    var k, id;
    if (!isObj(s)) return 'not a save';
    var objs = ['res', 'bld', 'tech', 'ther', 'seen', 'ev', 'jobs', 'made', 'rev'];
    for (var i = 0; i < objs.length; i++) if (!isObj(s[objs[i]])) return 'missing ' + objs[i];
    if (!Array.isArray(s.log)) return 'missing journal';
    for (id in s.ther) {
      var st = s.ther[id];
      if (st.st === 1 && (!isNum(st.n) || st.n <= 0 || !isNum(st.p) || !isNum(st.got))) return 'bad trial record';
    }
    // soft repairs
    if (!isNum(s.t) || s.t < 0) s.t = 0;
    if (!isNum(s.clicks) || s.clicks < 0) s.clicks = 0;
    if (!isNum(s.nextEv)) s.nextEv = 240;
    if (!isNum(s.seed)) s.seed = 1;
    if (!isNum(s.wonAt)) s.wonAt = 0;
    if (!isNum(s.popT) || s.popT < 0) s.popT = 0;
    s.won = !!s.won;
    for (k in s.tech) s.tech[k] = 1;
    return '';
  }
  function parseSave(text) { // accepts the raw JSON kept in localStorage or the base64 export string; throws on anything else
    var raw = String(text == null ? '' : text).replace(/^\s+|\s+$/g, '');
    if (!raw) throw new Error('Nothing to import.');
    var json = raw.charAt(0) === '{' ? raw : b64decode(raw.replace(/\s+/g, ''));
    var bad = checkRaw(JSON.parse(json));
    if (bad) throw new Error(bad);
    var s = E.deserialize(json);
    bad = checkState(s);
    if (bad) throw new Error(bad);
    return s;
  }

  // ── "new" markers. A key is new until the player has had its tab open and left it again.
  function tabKeys(id) {
    var keys = [], i, t;
    if (id === 'work') {
      D.BUILDINGS.forEach(function (b) { if (E.buildingVisible(state, b)) keys.push('b.' + b.id); });
      D.CRAFTS.forEach(function (c) { if (E.craftVisible(state, c)) keys.push('c.' + c.id); });
    } else if (id === 'staff') {
      D.JOBS.forEach(function (j) { if (E.jobVisible(state, j)) keys.push('j.' + j.id); });
    } else if (id === 'research') {
      E.availableTechs(state).forEach(function (x) { keys.push('t.' + x.id); });
      E.rumours(state).forEach(function (x) { keys.push('r.' + x.id); });
    } else if (id === 'clinic') {
      trialList().forEach(function (h) { keys.push('h.' + h.id); });
    } else if (id === 'ledger') {
      var th = null;
      for (i = 0; i < D.TECHS.length; i++) {
        t = D.TECHS[i]; if (!state.tech[t.id]) continue;
        if (t.theory) th = t.id;
        if (t.ledger) keys.push('l.' + t.ledger);
        if (t.cause) keys.push('l.c.' + t.id);
      }
      if (th) keys.push('l.t.' + th);
    }
    return keys;
  }
  function hasNew(id) { var k = tabKeys(id); for (var i = 0; i < k.length; i++) if (!state.seen[k[i]]) return true; return false; }
  function markSeen(id) { tabKeys(id).forEach(function (k) { state.seen[k] = 1; }); }
  function newTag(key) { return '<span class="tag new" data-f="new"' + (state.seen[key] ? ' hidden' : '') + '>new</span>'; }

  function freshState() {
    var s = E.newState(Date.now()), keep = state;
    state = s; markSeen('work'); state = keep;
    return s;
  }
  function trialList() {
    return D.THERAPIES.filter(function (h) { return E.therapyVisible(state, h) && !(state.ther[h.id] && state.ther[h.id].st === 2); });
  }
  function approvedList() {
    return D.THERAPIES.filter(function (h) { return state.ther[h.id] && state.ther[h.id].st === 2; })
      .sort(function (a, b) { return a.year - b.year; });
  }

  // ── tabs
  function tabVisible(id) {
    if (id === 'work' || id === 'journal') return true;
    if (state.seen['tab_' + id]) return true;
    var ok = false;
    if (id === 'staff') ok = state.pop >= 1 || E.employed(state) > 0;
    else if (id === 'research') ok = state.res.notes >= 10 || anyKey(state.tech);
    else if (id === 'clinic') ok = D.THERAPIES.some(function (h) { return E.therapyVisible(state, h); });
    else if (id === 'ledger') ok = !!state.tech.fabrica;
    if (ok) { state.seen['tab_' + id] = 1; if (active !== id) flags[id] = true; }
    return ok;
  }
  function switchTab(id) {
    if (id === active || !tabVisible(id)) return;
    scrollPos[active] = el.scroll.scrollTop;
    markSeen(active);
    active = id; flags[id] = false;
    TABS.forEach(function (t) { setHidden(el.panes[t.id], t.id !== id); });
    refresh();
    el.scroll.scrollTop = scrollPos[id] || 0;
  }
  function updateTabs() {
    TABS.forEach(function (t) {
      var b = el.tabs[t.id], vis = tabVisible(t.id);
      setHidden(b, !vis);
      setClass(b, 'on', t.id === active);
      if (t.id === 'ledger') setText(b.firstChild, NB.tabName(state.era));
      b.setAttribute('aria-selected', t.id === active ? 'true' : 'false');
      setHidden(b._dot, !(vis && t.id !== active && (flags[t.id] || hasNew(t.id))));
    });
  }
  function watchPop() { // a new member of staff arriving while the Staff tab is closed marks it, if they have nothing to do
    var p = Math.floor(state.pop);
    if (p > lastPop && active !== 'staff' && E.idle(state) > 0) flags.staff = true;
    lastPop = p;
  }

  // ── flows shown to the player: the engine's steady-state rates, plus what running trials draw (patients and supplies)
  function flowsNow() {
    var fl = E.flows(state, 0), net = {}, r;
    for (r in fl.net) net[r] = fl.net[r];
    var trials = trialFlows(net);
    return { net: net, eff: fl.eff, crafts: fl.crafts, trials: trials };
  }
  function trialFlows(net) {
    var list = [], want = 0, out = {}, id;
    for (id in state.ther) {
      var st = state.ther[id], h = E.therapy(id);
      if (!st || st.st !== 1 || !h) continue;
      var info = E.trialInfo(state, h), w = info.enrolRate, lim = '';
      for (var r in info.perPatient) {
        var per = info.perPatient[r];
        if (!(per > 0) || state.res[r] >= per) continue;
        var can = Math.max(0, net[r] || 0) / per;
        if (can < w) { w = can; lim = r; }
      }
      list.push({ id: id, info: info, w: w, lim: lim }); want += w;
    }
    var pool = state.res.patients || 0, inflow = Math.max(0, net.patients || 0), f = 1, noPatients = false;
    if (pool < 1 && want > inflow + 1e-12) { f = want > 0 ? inflow / want : 0; noPatients = true; }
    list.forEach(function (x) {
      var k = x.w * f;
      out[x.id] = { rate: k, max: x.info.enrolRate, lim: x.lim, noPatients: noPatients && !x.lim, inflow: inflow };
      for (var r in x.info.perPatient) net[r] = (net[r] || 0) - k * x.info.perPatient[r];
      net.patients = (net.patients || 0) - k;
    });
    return out;
  }

  // ── header and resources
  function updateHeader() {
    var era = D.ERAS[state.era] || D.ERAS[0];
    var ttl = E.title(state);
    setText(el.year, (ttl ? ttl + ' \u00b7 ' : '') + 'A.D. ' + E.year(state));
    setText(el.era, era.name);
    setText(el.span, era.span);
    setText(el.line, state.tech.bills
      ? avertedLine(E.survival(state).overall)
      : 'No one counts the dead.');
  }
  function avertedLine(f) { var n = Math.round(f * 100); return 'Of every 100 cancer deaths, ' + n + (n === 1 ? ' is' : ' are') + ' now averted.'; }
  function madeOf(resId) { var c = E.craftFor(resId); return c ? Math.floor((state.made[c.id] || 0) + 1e-9) : 0; }
  function updateResources(F) {
    var any = false, caps = E.caps(state), rates = F.net;
    D.RES.forEach(function (r) {
      var row = el.res[r.id], vis = E.resVisible(state, r.id);
      setHidden(row.tr, !vis);
      if (!vis) return;
      any = true;
      var amt = state.res[r.id] || 0, cap = caps[r.id], rt = rates[r.id] || 0, zero = Math.abs(rt) < 1e-9;
      var full = cap !== Infinity && cap > 0 && amt >= cap - 1e-9;
      setText(row.amt, fmtRes(r.id, amt));
      if (r.crafted || E.craftFor(r.id)) setText(row.cap, '');   // made things have no storage limit; the count made is on the Work tab
      else setText(row.cap, cap === Infinity ? '' : '/ ' + E.fmt(cap) + (full ? ' full' : ''));
      setClass(row.cap, 'full', full);
      setClass(row.tr, 'is-full', full);
      if (r.rare) { var arr = E.anomalyRate(state); setText(row.rate, arr ? '1 per ' + E.fmtTime(1 / arr) : ''); }
      else setText(row.rate, zero ? '' : (rt > 0 ? '+' : '') + rateNum(rt));
      setClass(row.rate, 'neg', rt < 0 && !zero);
    });
    setHidden(el.resBox, !any);
  }

  // ── structure rebuilds. A list's DOM is replaced only when its signature changes, and never while a finger
  //    or mouse button is down: iOS drops the click if the touched element is gone by touchend.
  function canRebuild() {
    var now = Date.now();
    if (press.down && now - press.at < 3000) return false;
    return now >= press.until;
  }
  function rebuild(id, sig, html) {
    var y = el.scroll.scrollTop;
    el.panels[id].innerHTML = html;
    sigs[id] = sig;
    el.scroll.scrollTop = y;
  }
  function ensure(id, sig, build, collect) {
    if (sigs[id] === sig) return;
    if (sigs[id] != null && !canRebuild()) return;   // retry on the next refresh
    rebuild(id, sig, build());
    refs[id] = collect(el.panels[id]);
  }
  function foldOpen(key, era) {
    var v = state.seen[key + era];
    if (v === 1) return true;
    if (v === 2) return false;
    return state.era - era < 2;
  }
  function foldHtml(key, era, n, isOpen, extra) {
    var e = D.ERAS[era];
    return '<button type="button" class="fold" data-act="fold" data-key="' + key + era + '" aria-expanded="' + isOpen + '">' +
      '<span class="row"><span class="f-name">' + esc(e.name) + '<span class="g-span"> ' + esc(e.span) + '</span>' + (extra || '') + '</span> ' +
      '<span class="f-n">' + n + ' ' + (isOpen ? '[\u2212]' : '[+]') + '</span></span></button>';
  }
  function eraGroups(list, eraOf) { // current-era items, then older eras newest first
    var by = {}, eras = [], cur = [];
    list.forEach(function (x) {
      var era = eraOf(x);
      if (era >= state.era) { cur.push(x); return; }
      if (!by[era]) { by[era] = []; eras.push(era); }
      by[era].push(x);
    });
    eras.sort(function (a, b) { return b - a; });
    return { cur: cur, eras: eras, by: by };
  }
  function shortOf(need) { // need: {res: per second}; which inputs are running out
    var out = [], worst = null, wv = Infinity;
    for (var r in need) {
      if (!(need[r] > 0)) continue;
      var have = state.res[r] || 0;
      if (have <= need[r] + 1e-9) out.push(r);
      if (have / need[r] < wv) { wv = have / need[r]; worst = r; }
    }
    if (!out.length && worst) out.push(worst);
    return out;
  }

  // ── Work: Observe, crafting, institutions
  function craftTimes(c, n) { // total cost of the next n units, walking down the learning curve
    var out = {}, m = E.mods(state).craft[c.id] || 1, made = state.made[c.id] || 0, r;
    for (var i = 0; i < n; i++) {
      var f = E.learnFactor({ made: (function () { var o = {}; o[c.id] = made + i; return o; })() }, c) * m;
      for (r in c.cost) out[r] = (out[r] || 0) + c.cost[r] * f * E.HAND;
    }
    return out;
  }
  function craftHtml(c) {
    return '<div class="craft-row" data-craft="' + c.id + '">' +
      '<button type="button" class="item craft" data-act="craft" data-id="' + c.id + '" data-n="1">' +
      '<span class="row"><span class="name">' + esc(c.name) + ' <span class="count" data-f="made"></span>' + newTag('c.' + c.id) + '</span> ' +
      '<span class="cost" data-f="cost">' + costSkel(c.cost) + '</span></span>' +
      '<span class="eta" data-f="eta"></span></button>' +
      '<button type="button" class="x10" data-act="craft" data-id="' + c.id + '" data-n="10" aria-label="Make 10 ' + esc(lc(c.out)) + '">\u00d710</button></div>';
  }
  function bldHtml(b) {
    return '<div class="qrow"><button type="button" class="item bld" data-act="build" data-id="' + b.id + '">' +
      '<span class="row"><span class="name">' + esc(b.name) + ' <span class="count" data-f="n"></span>' + newTag('b.' + b.id) + '</span> ' +
      '<span class="cost" data-f="cost">' + costSkel(b.cost) + '</span></span>' +
      '<span class="row"><span class="sub" data-f="prod"></span> <span class="eta" data-f="eta"></span></span>' +
      '<span class="why" data-f="eff" hidden></span>' +
      ' <span class="flav">' + esc(b.text) + '</span></button>' + qBtn('b', b.id) + '</div>';
  }
  function qBtn(k, id) { return '<button type="button" class="q" data-act="queue" data-k="' + k + '" data-id="' + id + '" hidden>Queue</button>'; }
  function collectQ(root) {
    var o = {}, list = root.querySelectorAll('[data-act="queue"]');
    for (var i = 0; i < list.length; i++) o[list[i].getAttribute('data-k') + '.' + list[i].getAttribute('data-id')] = list[i];
    return o;
  }
  function paintQ(btn, k, id, affordable) { // a toggle: 'Queue' to add, 'Queued · tap to remove' to take it off again
    if (!btn) return;
    var at = E.queued(state, k, id), free = state.queue.length < E.queueSlots(state);
    setHidden(btn, affordable && at < 0);
    setText(btn, at >= 0 ? 'Queued ' + (at + 1) + ' \u00b7 remove' : free ? 'Add to queue' : 'Queue full (' + state.queue.length + '/' + E.queueSlots(state) + ')');
    btn.setAttribute('aria-label', at >= 0 ? 'Queued, number ' + (at + 1) + '; tap to remove' : free ? 'Add to queue' : 'Queue full');
    setDisabled(btn, at < 0 && !free);
    setClass(btn, 'on', at >= 0);
  }
  function bldProd(b, m, caps) {
    var parts = [], r, x = [], k = (m.b[b.id] || 1);
    for (r in (b.out || {})) if (r !== 'patients') x.push('+' + rateOf(b.out[r] * k * (m.r[r] || 1), rn(r)));
    if (b.out && b.out.patients) parts.push('brings in +' + rateOf(b.out.patients * k * (m.r.patients || 1), rn('patients')));   // patients are not made
    if (x.length) parts.push('makes ' + x.join(', '));
    x = flowHtml(b['in'] || {}, '');
    if (x.length) parts.push('uses ' + x.join(', '));
    x = [];
    for (r in (b.cap || {})) if (caps[r] !== Infinity) x.push('+' + E.fmt(b.cap[r] * (m.cap[r] || 1)) + ' ' + rn(r));
    if (x.length) parts.push('stores ' + x.join(', '));
    if (b.house) parts.push('houses ' + E.fmt(b.house * m.house) + ' ' + plural(b.house * m.house, 'worker', 'workers'));
    x = [];
    for (var j in (b.boost || {})) { var job = E.job(j); if (job) x.push(esc(job.name) + ' +' + Math.round(b.boost[j] * 100) + '%'); }
    if (x.length) parts.push('boosts ' + x.join(', '));
    return parts.join('; ');
  }
  function effLine(e, need, verb) { // efficiency below 95% -> 'Running at 40%: short of coal.'
    if (!(e < 0.95)) return '';
    var s = shortOf(need);
    return verb + ' at ' + Math.round(e * 100) + '%: short of ' + joinAnd(s.map(function (r) { return rn(r); })) + '.';
  }
  function workGroups() {
    return eraGroups(D.BUILDINGS.filter(function (b) { return E.buildingVisible(state, b); }), function (b) { return b.era; });
  }
  function workSig() {
    var g = workGroups(), s = 'e' + state.era + '|m' + (state.seen.fold_make === 2 ? '-' : '+') + '|c:';
    D.CRAFTS.forEach(function (c) { if (E.craftVisible(state, c)) s += c.id + ','; });
    s += '|cur:' + g.cur.map(function (b) { return b.id; }).join(',');
    g.eras.forEach(function (e) { s += '|' + e + (foldOpen('fold_w', e) ? '+' : '-') + ':' + g.by[e].map(function (b) { return b.id; }).join(','); });
    return s;
  }
  function buildWork() {
    var h = [], g = workGroups(), crafts = D.CRAFTS.filter(function (c) { return E.craftVisible(state, c); });
    if (crafts.length) {
      var mk = state.seen.fold_make !== 2;   // open unless the player folded it away
      h.push('<h2 class="sec"><button type="button" class="sec-tog" data-act="fold" data-key="fold_make" aria-expanded="' + mk + '">Making ' + (mk ? '\u25be' : '\u25b8') + '</button></h2>');
      if (mk) {
        h.push('<p class="note">By hand, at half as much again as a worker at the bench pays. Each one made teaches the next: the cost falls with every unit, to a floor.</p>');
        crafts.forEach(function (c) { h.push(craftHtml(c)); });
      }
    }
    if (g.cur.length || g.eras.length) h.push('<h2 class="sec">Institutions</h2>');
    if (g.cur.length) {
      var e0 = D.ERAS[state.era];
      h.push('<div class="group" data-era="' + state.era + '">');
      if (g.eras.length) h.push('<h3 class="g-head">' + esc(e0.name) + '<span class="g-span">' + esc(e0.span) + '</span></h3>');
      g.cur.forEach(function (b) { h.push(bldHtml(b)); });
      h.push('</div>');
    }
    g.eras.forEach(function (era) {
      var isOpen = foldOpen('fold_w', era);
      h.push('<div class="group" data-era="' + era + '">' + foldHtml('fold_w', era, g.by[era].length, isOpen,
        '<span class="tag new" data-f="gnew" data-era="' + era + '" hidden>new</span>'));
      if (isOpen) g.by[era].forEach(function (b) { h.push(bldHtml(b)); });
      h.push('</div>');
    });
    return h.join('');
  }
  function collectWork(root) {
    var r = { yield: el.obsYield, crafts: {}, blds: {}, gnew: [] }, i, list;
    list = root.querySelectorAll('[data-craft]');
    for (i = 0; i < list.length; i++) {
      var bs = list[i].querySelectorAll('button'), f = fields(list[i]);
      r.crafts[list[i].getAttribute('data-craft')] = { b1: bs[0], b10: bs[1], f: f, p1: partsOf(f.cost), p10: null };
    }
    list = root.querySelectorAll('[data-act="build"]');
    for (i = 0; i < list.length; i++) { var bf = fields(list[i]); r.blds[list[i].getAttribute('data-id')] = { el: list[i], f: bf, p: partsOf(bf.cost) }; }
    list = root.querySelectorAll('[data-f="gnew"]');
    for (i = 0; i < list.length; i++) r.gnew.push(list[i]);
    r.q = collectQ(root);
    return r;
  }
  function updateWork(F) {
    ensure('work', workSig(), buildWork, collectWork);
    var r = refs.work, m = E.mods(state), caps = E.caps(state), rates = F.net, id;
    var y = '+' + E.fmt(m.click) + ' ' + plural(m.click, 'observation', 'observations');
    if (m.clickKn > 0 && rates.knowledge > 0) y += ', +' + E.fmt(m.clickKn * rates.knowledge) + ' knowledge';
    if (state.res.notes >= caps.notes - 1e-9) y += ' (store full)';
    setText(r.yield, y);
    for (id in r.crafts) {
      var c = E.craftDef(id), cr = r.crafts[id];
      if (!c) continue;
      var cost = E.handCost(state, c), cost10 = craftTimes(c, 10);
      var can = E.canAfford(state, cost);
      paintCost(cr.p1, cost);
      setText(cr.f.made, E.fmtInt(Math.floor((state.made[id] || 0) + 1e-9)) + ' made');
      setText(cr.f.eta, can ? '' : etaText(eta(cost, rates)));
      setDisabled(cr.b1, !can);
      setDisabled(cr.b10, !E.canAfford(state, cost10));
      setHidden(cr.f['new'], state.seen['c.' + id]);
    }
    for (id in r.blds) {
      var b = E.building(id), x = r.blds[id];
      if (!b) continue;
      var bc = E.buildingCost(state, b), maxed = E.buildingMaxed(state, b), ok = !maxed && E.canAfford(state, bc), n = state.bld[id] || 0;
      var painted = paintCost(x.p, bc);
      setText(x.f.n, maxed ? '(installed)' : '(' + n + ')');
      setHtml(x.f.prod, bldProd(b, m, caps));
      setText(x.f.eta, ok || maxed ? '' : (painted.over.length ? 'needs storage' : etaText(eta(bc, rates))));
      var eff = '';
      if (n > 0 && b['in']) {
        var need = {}; for (var k in b['in']) need[k] = b['in'][k] * n;
        eff = effLine(F.eff['b:' + id], need, 'Running');
      }
      setHtml(x.f.eff, eff); setHidden(x.f.eff, !eff);
      setDisabled(x.el, !ok);
      paintQ(r.q['b.' + id], 'b', id, ok || maxed);
      setHidden(x.f['new'], state.seen['b.' + id]);
    }
    r.gnew.forEach(function (node) {
      var era = +node.getAttribute('data-era'), fresh = false;
      D.BUILDINGS.forEach(function (b) { if (b.era === era && E.buildingVisible(state, b) && !state.seen['b.' + b.id]) fresh = true; });
      setHidden(node, !fresh);
    });
  }

  // ── Staff: who is employed where. A separate tab rather than a section of Work, because assignment is the
  //    decision the player revisits most often, and Work is already long (Observe, crafting, institutions by era).
  function jobPer(j) { // one worker: outputs, other inputs, wages, crafting
    var m = E.mods(state), mult = (m.j[j.id] || 1) * (m.jb[j.id] || 1), o = { out: {}, ins: {}, wages: 0, craft: null, crate: 0, cin: {} }, r;
    for (r in (j.out || {})) o.out[r] = j.out[r] * mult * (m.r[r] || 1);
    for (r in (j['in'] || {})) {
      var v = j['in'][r] * (m.jin[j.id] && m.jin[j.id][r] ? m.jin[j.id][r] : 1);
      if (r === 'coin') o.wages = v; else o.ins[r] = v;
    }
    if (j.cure && o.ins.patients) { var cr = o.ins.patients * E.survival(state).overall; if (cr > 0) o.out.cured = cr; }   // the share saved
    if (j.craft) {
      var c = E.craftDef(j.craft), cc = E.craftCost(state, c);
      o.craft = c; o.crate = j.rate * mult;
      for (r in cc) o.cin[r] = cc[r] * o.crate;
    }
    return o;
  }
  function jobNeed(j, n) { // everything n workers consume per second
    var p = jobPer(j), need = {}, r;
    for (r in p.ins) need[r] = (need[r] || 0) + p.ins[r] * n;
    for (r in p.cin) need[r] = (need[r] || 0) + p.cin[r] * n;
    if (p.wages > 0) need.coin = (need.coin || 0) + p.wages * n;
    return need;
  }
  function jobIO(j) { // only what the one-line summary does not already say
    var p = jobPer(j);
    return p.craft && p.crate > 0 ? 'Each worker finishes one every ' + E.fmtTime(1 / p.crate) + '.' : '';
  }
  function jobBoosts(j) {
    var out = [], m = E.mods(state);
    D.BUILDINGS.forEach(function (b) {
      if (!b.boost || !b.boost[j.id] || !E.buildingVisible(state, b)) return;
      out.push(esc(b.name) + ' +' + Math.round(b.boost[j.id] * 100) + '% (' + (state.bld[b.id] || 0) + ')');
    });
    if (!out.length) return '';
    var tot = (m.jb[j.id] || 1) - 1;
    return 'Boosts: ' + out.join(', ') + (tot > 0 ? ' \u00b7 now +' + Math.round(tot * 100) + '%' : '');
  }
  function jobLineage(j) { // 'Becomes …' / 'Was …': the jobs that evolve into one another
    var parts = [], prev = E.jobFrom(j.id), nx = j.next && E.job(j.next);
    if (prev) parts.push('Formerly ' + esc(prev.name.toLowerCase()) + '.');
    if (nx) parts.push('The work will change with the times.');
    return parts.length ? '<div class="note">' + parts.join(' ') + '</div>' : '';
  }
  var openJobs = {};   // job cards the player has opened (this session)
  function jobSummary(j) { // the job in a line: what one worker makes
    var p = jobPer(j);
    var outs = p.craft ? ['+' + rateOf(p.crate, rn(p.craft.out))] : flowHtml(p.out, '+'), costs = [], need = jobNeed(j, 1), r;
    for (r in need) costs.push('\u2212' + rateOf(need[r], rn(r)));
    return outs.join(', ') + (costs.length ? ' <span class="jcost">\u00b7 ' + costs.join(', ') + '</span>' : '');
  }
  function jobHtml(j) {
    function btn(n) {
      return '<button type="button" class="step" data-act="assign" data-id="' + j.id + '" data-n="' + n + '" aria-label="' +
        (n > 0 ? 'Assign ' : 'Withdraw ') + Math.abs(n) + ' ' + esc(j.name) + '">' + (n > 0 ? '+' : '\u2212') + Math.abs(n) + '</button>';
    }
    var open = !!openJobs[j.id];   // compact by default: name, count, -1 / +1 and a one-line summary; tap the name for the rest
    return '<div class="card job" data-job="' + j.id + '">' +
      '<div class="jrow"><button type="button" class="jname" data-act="jinfo" data-id="' + j.id + '" aria-expanded="' + open + '"><span class="name">' + esc(j.name) + newTag('j.' + j.id) + '</span>' +
      '<span class="jsum" data-f="sum"></span></button><span class="count n-big" data-f="n"></span>' + btn(-1) + btn(1) + '</div>' +
      '<div class="why" data-f="eff" hidden></div>' +
      '<div class="jdet" data-f="det"' + (open ? '' : ' hidden') + '>' +
      '<div class="sub" data-f="io" hidden></div>' +
      '<div class="boost" data-f="boost" hidden></div>' +
      '<div class="flav">' + esc(j.text) + '</div>' + jobLineage(j) +
      '<div class="ctl">' + btn(-10) + btn(10) + '</div></div></div>';
  }
  var JOB_KINDS = [['industry', 'Industry', 'Materials and manufactured goods.'], ['research', 'Research', 'Observation, knowledge and the laboratory.'], ['clinic', 'Clinical', 'Patients seen, treated and recorded.']];
  function staffGroups() { // by kind (industry, research, clinic), each oldest first
    var by = {};
    D.JOBS.forEach(function (j) { if (E.jobVisible(state, j)) (by[j.kind || 'research'] = by[j.kind || 'research'] || []).push(j); });
    return by;
  }
  function kindOpen(k) { return state.seen['fold_k_' + k] !== 2; }
  function staffSig() {
    var g = staffGroups(), s = 'k';
    JOB_KINDS.forEach(function (k) { s += '|' + k[0] + (kindOpen(k[0]) ? '+' : '-') + ':' + (g[k[0]] || []).map(function (j) { return j.id; }).join(','); });
    return s;
  }
  function buildStaff() {
    var h = [], g = staffGroups(), any = false;
    h.push('<p class="staffline">Workers <span class="mono" data-f="pop"></span> / housing <span class="mono" data-f="house"></span> \u00b7 idle <span class="mono" data-f="idle"></span></p>');
    h.push('<p class="note" data-f="arrive"></p>');
    h.push('<p class="note">A job whose inputs run short slows down, and so does everything that depends on what it makes.</p>');
    JOB_KINDS.forEach(function (k) {
      var list = g[k[0]] || [], open = kindOpen(k[0]);
      if (!list.length) return;
      any = true;
      h.push('<div class="group" data-kind="' + k[0] + '"><h2 class="sec"><button type="button" class="sec-tog" data-act="fold" data-key="fold_k_' + k[0] + '" aria-expanded="' + open + '" title="' + esc(k[2]) + '">' +
        esc(k[1]) + ' ' + (open ? '\u25be' : '\u25b8') + '<span class="g-work" data-f="gw" data-kind="' + k[0] + '"></span></button></h2>');
      if (open) list.forEach(function (j) { h.push(jobHtml(j)); });
      h.push('</div>');
    });
    if (!any) h.push('<p class="note">No work to assign yet.</p>');
    return h.join('');
  }
  function collectStaff(root) {
    var r = { top: fields(root), jobs: {}, gw: [] }, i, list = root.querySelectorAll('[data-job]');
    for (i = 0; i < list.length; i++) {
      var btns = {}, bl = list[i].querySelectorAll('[data-act="assign"]');
      for (var k = 0; k < bl.length; k++) btns[bl[k].getAttribute('data-n')] = bl[k];
      r.jobs[list[i].getAttribute('data-job')] = { f: fields(list[i]), b: btns };
    }
    list = root.querySelectorAll('[data-f="gw"]');
    for (i = 0; i < list.length; i++) r.gw.push(list[i]);
    return r;
  }
  function arrivalText() {
    var H = E.housing(state), pop = Math.floor(state.pop);
    if (pop >= H) {
      var homes = D.BUILDINGS.filter(function (b) { return b.house && E.buildingVisible(state, b); }).map(function (b) { return b.name; });
      return 'Housing is full. More room: ' + (homes.length ? joinAnd(homes) : 'none available yet') + '.';
    }
    if (!(state.res.coin > 0)) return 'No one will come to work for you while you have no coin.';
    var rate = E.mods(state).pop * Math.max(0.1, 0.004 * state.pop), left = Math.max(0, 1 - (state.popT || 0)) / rate;
    return 'Another arrives in about ' + E.fmtTime(Math.max(1, Math.ceil(left))) + '.';
  }
  function updateStaff(F) {
    ensure('staff', staffSig(), buildStaff, collectStaff);
    var r = refs.staff, idle = E.idle(state), id;
    setText(r.top.pop, String(Math.floor(state.pop)));
    setText(r.top.house, String(E.housing(state)));
    setText(r.top.idle, String(idle));
    setText(r.top.arrive, arrivalText());
    for (id in r.jobs) {
      var j = E.job(id), x = r.jobs[id], n = state.jobs[id] || 0;
      if (!j) continue;
      setText(x.f.n, String(n));
      setHtml(x.f.sum, jobSummary(j));
      setHidden(x.f.det, !openJobs[id]);
      var io = openJobs[id] ? jobIO(j) : ''; setHtml(x.f.io, io); setHidden(x.f.io, !io);
      var eff = n > 0 ? effLine(F.eff['j:' + id], jobNeed(j, n), 'Working') : '';
      setHtml(x.f.eff, eff); setHidden(x.f.eff, !eff);
      var bo = openJobs[id] ? jobBoosts(j) : '';
      setHtml(x.f.boost, bo); setHidden(x.f.boost, !bo);
      setDisabled(x.b['-10'], n <= 0); setDisabled(x.b['-1'], n <= 0);
      setDisabled(x.b['1'], idle <= 0); setDisabled(x.b['10'], idle <= 0);
      setHidden(x.f['new'], state.seen['j.' + id]);
    }
    r.gw.forEach(function (node) {
      var kind = node.getAttribute('data-kind'), w = 0;
      D.JOBS.forEach(function (j) { if ((j.kind || 'research') === kind) w += state.jobs[j.id] || 0; });
      setText(node, w ? ' \u00b7 ' + w + ' at work' : '');
    });
  }

  // ── Research: open technologies, rumours, the discovered list
  function techList() {
    var list = E.availableTechs(state), order = {};
    D.TECHS.forEach(function (t, i) { order[t.id] = i; });
    return list.sort(function (a, b) {
      var ka = E.techCost(a, state).knowledge || 0, kb = E.techCost(b, state).knowledge || 0;
      return ka - kb || order[a.id] - order[b.id];
    });
  }
  function ownedTechs() {
    return D.TECHS.filter(function (t) { return state.tech[t.id]; }).sort(function (a, b) { return a.year - b.year; });
  }
  function researchSig() {
    var n = 0, k; for (k in state.tech) n++;
    return techList().map(function (t) { return t.id; }).join(',') + '|r:' + E.rumours(state).map(function (t) { return t.id; }).join(',') +
      '|' + n + (open.disc ? '+' : '-') + '|a:' + (E.insightVisible(state) ? Object.keys(state.insight).join(',') : '-');
  }
  function insightsHtml() {
    if (!E.insightVisible(state)) return '';
    var h = ['<h2 class="sec">Anomalies</h2><p class="note">Results that do not fit. They arrive slowly whatever you do, faster with the facilities that read tumours closely: about one every <span data-f="arate"></span>. Each insight lasts the rest of this run; unspent anomalies are worth citations when you publish.</p>'];
    D.INSIGHTS.forEach(function (x) {
      var got = !x.repeat && state.insight[x.id];
      h.push('<button type="button" class="item insight" data-act="insight" data-id="' + x.id + '"' + (got ? ' disabled' : '') + '><span class="row"><span class="name">' + esc(x.name) + (got ? ' <span class="tag">done</span>' : '') + '</span> ' +
        '<span class="cost">' + (got ? '' : x.cost + ' ' + plural(x.cost, 'anomaly', 'anomalies')) + '</span></span><span class="flav">' + esc(x.text) + '</span></button>');
    });
    return h.join('');
  }
  function buildResearch() {
    var h = [insightsHtml()], list = techList(), owned = ownedTechs(), rum = E.rumours(state);
    if (!list.length) h.push('<p class="note">' + (owned.length ? 'Nothing further to study for now.' : 'Nothing to study yet.') + '</p>');
    list.forEach(function (t) {
      var tx = E.techText(t.id), fx = E.effectText(t);
      h.push('<div class="qrow"><button type="button" class="item tech" data-act="tech" data-id="' + t.id + '">' +
        '<span class="row"><span class="name">' + esc(t.name) + (t.spec ? '<span class="tag spec">speculative</span>' : '') + newTag('t.' + t.id) + '</span> ' +
        '<span class="cost" data-f="cost">' + costSkel(E.techCost(t, state)) + '</span></span>' +
        (fx && t.opens == null ? '<span class="sub">' + esc(fx) + '</span>' : '') +   // what a new era brings stays a surprise until it opens
        '<span class="who"><span class="mono">' + t.year + '</span>' + (tx.who ? ' \u00b7 ' + esc(tx.who) : '') + '</span>' +
        (tx.text ? ' <span class="flav">' + esc(tx.text) + '</span>' : '') +
        ' <span class="why" data-f="why" hidden></span></button>' + qBtn('t', t.id) + '</div>');
    });
    if (rum.length) {
      h.push('<h2 class="sec">Rumours</h2><p class="note">Something is waiting to be noticed. Follow the hint.</p>');
      rum.forEach(function (t, i) {   // no name, year, cost or id in the page: only the hint
        h.push('<div class="rumour" data-rumour="' + i + '"><span class="row"><span class="name">???</span>' + newTag('r.' + t.id) + '</span>' +
          ' <span class="flav">' + esc(t.hint) + '</span></div>');
      });
    }
    if (owned.length) {
      h.push('<button type="button" class="fold" data-act="fold" data-key="disc" aria-expanded="' + open.disc + '">' +
        '<span class="row"><span class="f-name">Discovered (' + owned.length + ')</span> <span class="f-n">' + (open.disc ? '[\u2212]' : '[+]') + '</span></span></button>');
      if (open.disc) {
        h.push('<ol class="list disc">');
        owned.forEach(function (t) {
          var tx = E.techText(t.id);
          h.push('<li><span class="y">' + t.year + '</span><span class="t">' + esc(t.name) + (t.auto ? '<span class="tag chance">by chance</span>' : '') +
            (tx.who ? '<small>' + esc(tx.who) + '</small>' : '') + (D.REFS && D.REFS[t.id] ? '<small>First published in: ' + esc(D.REFS[t.id]) + '.</small>' : '') + '</span></li>');
        });
        h.push('</ol>');
      }
    }
    return h.join('');
  }
  function collectResearch(root) {
    var r = { techs: {}, rum: [], ins: {}, arate: root.querySelector('[data-f="arate"]') }, list = root.querySelectorAll('[data-act="tech"]'), i;
    var il = root.querySelectorAll('[data-act="insight"]'); for (i = 0; i < il.length; i++) r.ins[il[i].getAttribute('data-id')] = il[i];
    for (i = 0; i < list.length; i++) { var f = fields(list[i]); r.techs[list[i].getAttribute('data-id')] = { el: list[i], f: f, p: partsOf(f.cost) }; }
    var rum = E.rumours(state);
    list = root.querySelectorAll('[data-rumour]');
    for (i = 0; i < list.length; i++) r.rum.push({ f: fields(list[i]), id: rum[+list[i].getAttribute('data-rumour')].id });
    r.q = collectQ(root);
    return r;
  }
  function updateResearch(F) {
    ensure('research', researchSig(), buildResearch, collectResearch);
    var r = refs.research, rates = F.net;
    if (r.arate) { var ar = E.anomalyRate(state); setText(r.arate, ar ? E.fmtTime(1 / ar) : 'never, yet'); }
    D.INSIGHTS.forEach(function (x) { var b = r.ins[x.id]; if (b) setDisabled(b, (!x.repeat && state.insight[x.id]) || (state.res.anomalies || 0) < x.cost); });
    for (var id in r.techs) {
      var t = E.tech(id), x = r.techs[id];
      if (!t) continue;
      if (state.tech[id]) { setDisabled(x.el, true); setHidden(x.f.why, true); if (refs.research.q['t.' + id]) setHidden(refs.research.q['t.' + id], true); continue; }   // bought; list not rebuilt yet
      var cost = E.techCost(t, state), blocked = E.techBlocked(state, t), ok = E.canAfford(state, cost), why = '';
      var painted = paintCost(x.p, cost);
      if (blocked) why = blocked + '.';
      if (!ok) why += (why ? ' ' : '') + whyShort(cost, rates, painted);
      setText(x.f.why, why);
      setHidden(x.f.why, !why);
      setDisabled(x.el, !!blocked || !ok);
      paintQ(refs.research.q['t.' + id], 't', id, ok && !blocked);
      setHidden(x.f['new'], state.seen['t.' + id]);
    }
    r.rum.forEach(function (x) { setHidden(x.f['new'], state.seen['r.' + x.id]); });
  }

  // ── Clinic: trials driven by enrolment and statistical power
  function stageText(info) {
    if (info.stages === 1) return info.name;
    if (info.stages === 3) return info.name + ' of III';
    return info.name + ' (' + (info.phase + 1) + ' of ' + info.stages + ')';
  }
  function helpsText(h) {
    if (!state.tech.morgagni) return 'Effect unknown until tumours can be told apart.';
    var names = [], n = 0;
    D.TYPES.forEach(function (ty) { if (h.fx[ty.id] > 0) { names.push({ n: ty.name, e: h.fx[ty.id] }); n++; } });
    if (n === D.TYPES.length) return 'Helps: all tumour groups.';
    if (!n) return 'Helps: no tumour group directly.';
    names.sort(function (a, b) { return b.e - a.e; });
    return 'Helps: ' + names.map(function (x) { return x.n; }).join(', ') + '.';
  }
  function phaseOf(h) { // cheap stage lookup for the structure signature
    var st = state.ther[h.id], stages = D.TRIALS.stages(h.era), ph = Math.min(st ? st.ph || 0 : 0, stages - 1);
    return { ph: ph, p1: stages === 3 && ph === 0 };
  }
  function clinicSig() {
    var m = E.mods(state);
    return trialList().map(function (h) { var p = phaseOf(h); return h.id + ':' + p.ph + (p.p1 ? 'p' : ''); }).join(',') + '|' +
      E.approvedCount(state) + (open.practice ? '+' : '-') + (state.tech.morgagni ? 'm' : '') + (m.auto ? 'a' : '') + (m.bio ? 'b' : '');
  }
  function sizeLabel(info, st) { return info.isPhase1 ? 'dose escalation' : lcFirst(SIZE_NAMES[st && st.sz != null ? st.sz : 1] || 'Standard'); }
  function therHtml(x) {
    var info = E.trialInfo(state, x), h = [];
    h.push('<div class="card ther" data-ther="' + x.id + '">' +
      '<div class="row"><span class="name">' + esc(x.name) + (x.spec ? '<span class="tag spec">speculative</span>' : '') +
      (info.bio ? '<span class="tag bio">targeted: biomarker selection</span>' : '') + newTag('h.' + x.id) + '</span> ' +
      '<span class="stage" data-f="stage"></span></div>' +
      '<div class="meta">Setup <span class="cost-in" data-f="setup">' + costSkel(info.setup) + '</span></div>' +
      '<div class="meta">Per patient <span class="cost-in" data-f="pp">' + costSkel(info.perPatient) + '</span></div>' +
      '<div class="meta note" data-f="ppnote" hidden></div>' +
      '<div class="meta" data-f="info"></div>' +
      '<div class="helps">' + esc(helpsText(x)) + '</div>' +
      (x.trial ? '<div class="meta landmark">Landmark trial: ' + esc(x.trial) + '</div>' : '') +
      '<div class="prog" data-f="prog" hidden><div><span class="bar" data-f="bar" aria-hidden="true"></span><span data-f="enr"></span></div>' +
      '<div data-f="rate"></div><div class="why" data-f="pause" hidden></div>' +
      '<div class="go"><button type="button" class="stop" data-act="stop" data-id="' + x.id + '">Stop</button>' +
      '<span class="note">Stopping loses the patients enrolled so far and the setup.</span></div></div>' +
      '<div class="sizes" data-f="sizes">');
    if (info.isPhase1) {
      h.push('<button type="button" class="size" data-act="trial" data-id="' + x.id + '" data-k="0"><span class="sz-l">Start dose escalation</span> ' +
        '<span class="sz-d" data-f="s0"></span></button>');
    } else {
      SIZE_NAMES.forEach(function (l, k) {
        h.push('<button type="button" class="size" data-act="trial" data-id="' + x.id + '" data-k="' + k + '"><span class="sz-l">' + l + '</span> ' +
          '<span class="sz-d" data-f="s' + k + '"></span></button>');
      });
    }
    h.push('</div><div class="why" data-f="why" hidden></div></div>');
    return h.join('');
  }
  function buildClinic() {
    var h = [], list = trialList(), done = approvedList(), m = E.mods(state);
    h.push('<p class="trials">Trials running <span class="mono" data-f="run"></span></p>');
    h.push('<p class="design">Design in use: <span class="dname" data-f="dname"></span></p>');
    h.push('<p class="note" data-f="dstat"></p>');
    h.push('<p class="note">Each size is chosen for an estimated power. The estimate rests on what is known of the therapy\u2019s effect: it is uncertain, and improves with each completed stage.</p>');
    if (m.auto) h.push('<p class="note">A successful stage starts the next one automatically, at the same size, whenever a slot and the funds are free.</p>');
    if (!list.length) h.push('<p class="note">Nothing is awaiting trial. New therapies come from research.</p>');
    list.forEach(function (x) { h.push(therHtml(x)); });
    if (done.length) {
      h.push('<button type="button" class="fold" data-act="fold" data-key="practice" aria-expanded="' + open.practice + '">' +
        '<span class="row"><span class="f-name">In practice (' + done.length + ')</span> <span class="f-n">' + (open.practice ? '[\u2212]' : '[+]') + '</span></span></button>');
      if (open.practice) {
        h.push('<ol class="list practice">');
        done.forEach(function (x) {
          var tx = E.therapyText(x.id);
          h.push('<li><span class="y">' + x.year + '</span><span class="t">' + esc(x.name) +
            (x.spec ? '<span class="tag spec">speculative</span>' : '') + (tx.text ? '<small>' + esc(tx.text) + '</small>' : '') + '</span></li>');
        });
        h.push('</ol>');
      }
    }
    return h.join('');
  }
  function collectClinic(root) {
    var r = { top: fields(root), th: {} }, list = root.querySelectorAll('[data-ther]');
    for (var i = 0; i < list.length; i++) {
      var f = fields(list[i]), btns = list[i].querySelectorAll('[data-act="trial"]');
      r.th[list[i].getAttribute('data-ther')] = { f: f, setup: partsOf(f.setup), pp: partsOf(f.pp), btns: Array.prototype.slice.call(btns) };
    }
    return r;
  }
  function designStat(d) {
    var parts = ['noise \u00d7' + E.fmt(d.sigma / 2), 'enrolment \u00d7' + E.fmt(d.enrol), 'patients needed \u00d7' + E.fmt(d.nmult)];
    if (d.bio) parts.push('biomarker selection');
    var better = E.availableTechs(state).filter(function (t) { return t.fx.some(function (f) { return DESIGN_FX[f[0]]; }); }).map(function (t) { return t.name; });
    return parts.join(' \u00b7 ') + '. ' + (better.length ? 'Improved by research into ' + joinAnd(better) + '.' : 'Better designs come from research into how trials are run.');
  }
  function enrolTime(n, info, F) { // seconds to enrol n at the current patient supply
    var pool = state.res.patients || 0, inflow = Math.max(0, F.net.patients || 0), rate = info.enrolRate;
    if (!(rate > 0)) return Infinity;
    if (pool >= n) return n / rate;
    if (!(inflow > 0)) return Infinity;
    return Math.max(n / rate, (n - pool) / inflow);
  }
  function timeText(sec) { return sec === Infinity ? 'not enough patients coming' : 'about ' + E.fmtTime(Math.max(1, Math.ceil(sec))); }
  function supplyItems(info, n) {
    var out = [];
    for (var r in info.perPatient) out.push({ r: r, need: info.perPatient[r], short: (state.res[r] || 0) < info.perPatient[r] * n - 1e-9, over: false });
    return out;
  }
  function supplyNote(info, n, painted, label) {
    if (!painted.short.length) return '';
    var tot = painted.short.map(function (r) { return fmtRes(r, info.perPatient[r] * n) + ' ' + rn(r); });
    return '\u2717 would run out before ' + label + ' (' + E.fmtInt(n) + ' patients needs ' + tot.join(', ') + '). The trial pauses, without losing patients, until it is restocked.';
  }
  function updateClinic(F) {
    ensure('clinic', clinicSig(), buildClinic, collectClinic);
    var r = refs.clinic, m = E.mods(state), running = E.runningTrials(state), free = running < m.slots, d = E.design(state), rates = F.net;
    setText(r.top.run, running + ' / ' + m.slots);
    setText(r.top.dname, d.name);
    setText(r.top.dstat, designStat(d));
    for (var id in r.th) {
      var h = E.therapy(id), x = r.th[id], f = x.f, st = state.ther[id];
      if (!h) continue;
      if (st && st.st === 2) {   // approved; card not rebuilt yet
        setText(f.stage, 'In practice'); setHidden(f.prog, true); setHidden(f.why, true); setHidden(f.sizes, true); continue;
      }
      var info = E.trialInfo(state, h), isRunning = info.status === 1;
      setText(f.stage, stageText(info));
      paintCost(x.setup, info.setup);
      setText(f.info, 'Enrols up to ' + rateOf(info.enrolRate, 'patients') + ' \u00b7 ' +
        (info.fails ? info.fails + ' earlier ' + plural(info.fails, 'failure', 'failures') : 'no earlier failures'));
      setHidden(f.prog, !isRunning);
      setHidden(f.sizes, isRunning);
      var why = '';
      if (isRunning) {
        var left = Math.max(0, info.n - info.got), tf = F.trials[id] || { rate: 0, max: info.enrolRate, lim: '', noPatients: false, inflow: 0 };
        var ppR = paintParts(x.pp, supplyItems(info, left));
        setHtml(f.ppnote, supplyNote(info, left, ppR, 'enrolment is complete')); setHidden(f.ppnote, !ppR.short.length);
        setHtml(f.bar, bar(info.got / info.n, 20));
        setHtml(f.enr, '<span class="cp">enrolled ' + E.fmtInt(Math.floor(info.got + 1e-9)) + ' / ' + E.fmtInt(info.n) + '</span>');
        setText(f.rate, 'Enrolling ' + rateOf(tf.rate, 'patients') + ' (' + sizeLabel(info, st) + (info.isPhase1 ? '' : ' size') + ')' +
          (tf.rate > 1e-12 ? ' \u00b7 about ' + E.fmtTime(Math.max(1, Math.ceil(left / tf.rate))) + ' left' : ''));
        var pause = '';
        if (tf.rate < 1e-12) pause = 'Paused: ' + (tf.lim ? 'short of ' + rn(tf.lim) : 'no patients') + '.';
        else if (tf.rate < tf.max * 0.95) pause = 'Slowed: ' + (tf.lim ? 'short of ' + rn(tf.lim) : 'no patients waiting; enrolling them as they arrive (' + rateNum(tf.inflow) + ')') + '.';
        setHtml(f.pause, pause); setHidden(f.pause, !pause);
      } else {
        var nFull = info.sizes[info.isPhase1 ? 0 : 1].n;
        var ppI = paintParts(x.pp, supplyItems(info, nFull));
        setHtml(f.ppnote, supplyNote(info, nFull, ppI, info.isPhase1 ? 'a full dose escalation' : 'a full Standard enrolment')); setHidden(f.ppnote, !ppI.short.length);
        var setupOk = E.canAfford(state, info.setup);
        info.sizes.forEach(function (sz, k) {
          setHtml(f['s' + k], '<span class="cp">' + E.fmtInt(sz.n) + ' patients</span> \u00b7 estimated <span class="cp">' + (info.isPhase1 ? 'success ' : 'power ') + pct(sz.est) +
            '</span> \u00b7 <span class="cp">' + timeText(enrolTime(sz.n, info, F)) + '</span>');
        });
        x.btns.forEach(function (b) { setDisabled(b, !free || !setupOk); });
        var parts = [];
        if (!free) parts.push('No free trial slot (' + running + ' / ' + m.slots + ' running)');
        if (!setupOk) { var t = eta(info.setup, rates); parts.push('Not enough coin for the setup (' + (t === Infinity ? 'no income' : etaText(t)) + ')'); }
        why = parts.length ? parts.join('. ') + '.' : '';
      }
      setText(f.why, why); setHidden(f.why, !why);
      setHidden(f['new'], state.seen['h.' + id]);
    }
  }

  // ── Ledger: your own notebook. Its medium follows the era (see notebook.js).
  function theoryHistory() {
    var list = [{ text: DEFAULT_THEORY, year: 150 }];
    D.TECHS.filter(function (t) { return state.tech[t.id] && t.theory; }).sort(function (a, b) { return a.year - b.year; })
      .forEach(function (t) { list.push({ text: t.theory, year: t.year }); });
    return list;
  }
  function elnRequired() { // the first required field your administrator has added and nobody has filled in, or ''
    var at = state.seen.eln_at; if (at == null) return '';
    var done = state.seen.eln_req || 0, added = Math.min(NB.REQUIRED.length, 1 + Math.floor(Math.max(0, state.played - at) / NB.REQUIRED_EVERY));
    return done < added ? NB.REQUIRED[done] : '';
  }

  function signer() {
    var t = E.team(state), c = t.length ? E.collab(t[0]) : null;
    if (E.title(state) === 'Professor') return 'yourself, as PI';
    return c ? c.name : 'the PI';
  }
  var openTheories = false;
  function ledgerHtml() {
    var h = [], causes = [], lines = [], has = {}, sv = E.survival(state), chance = 0, md = NB.medium(state.era);
    D.TECHS.forEach(function (t) {
      if (!state.tech[t.id]) return;
      if (t.cause) causes.push(t.cause);
      if (t.ledger) has[t.ledger] = true;
      if (t.auto) chance++;
    });
    var yr = E.year(state), ttl = E.title(state), pages = 1 + Math.floor(state.log.length / 3);
    if (md === 'scrawl') h.push('<p class="nb-head">Lab book</p>');
    else if (md === 'bound') h.push('<p class="nb-head">Laboratory notebook No. ' + (state.era * 3 + 1 + (state.legacy.pubs || 0)) + ' · p. ' + pages + '<span class="nb-date">' + esc(NB.date(yr, 'page' + pages, 'bound')) + '</span></p>');
    else {
      var req = elnRequired();
      h.push('<div class="nb-bar"><span>ELN · LC-' + String(1000 + (state.legacy.pubs || 0) + 1).slice(-4) + ' · v' + (state.log.length + Object.keys(state.tech).length) + '</span>' +
        '<span class="nb-sync" data-f="sync"></span></div>');
      if (req) h.push('<div class="nb-req"><p><b>Required field missing:</b> ' + esc(req) + ' <span class="req">*</span><br>This page cannot be signed until all required fields are complete.</p>' +
        '<div class="btns"><button type="button" data-act="eln-fill">Fill in ' + esc(req.toLowerCase()) + '</button></div></div>');
    }
    // the prevailing theory; the ones it replaced behind a tap
    var th = theoryHistory(), now = th[th.length - 1], old = th.slice(0, -1);
    h.push('<h2>Prevailing theory</h2><p class="theory">' + esc(now.text) + '</p>');
    if (old.length) {
      h.push('<button type="button" class="more-tog" data-act="theories" aria-expanded="' + openTheories + '">Earlier theories (' + old.length + ') ' + (openTheories ? '\u25be' : '\u25b8') + '</button>');
      if (openTheories) h.push('<ul class="theory-old">' + old.slice().reverse().map(function (x, i) {
        return '<li><span class="yr">' + (x.year < 1000 ? 'c. ' : '') + x.year + '\u2013' + th[old.length - i].year + '</span> ' + esc(x.text) + '</li>';
      }).join('') + '</ul>');
    }
    if (state.tech.bills) {
      h.push('<h2>The count</h2>');
      h.push('<p>' + avertedLine(sv.overall) + '</p>' +
        '<p class="mono"><span class="bar" aria-hidden="true">' + bar(sv.overall, 20) + '</span>' + pct(sv.overall) + '</p>');
    }
    if (has.types) {
      h.push('<h2>Tumour groups</h2>');
      h.push('<table class="types"><tbody>');
      D.TYPES.forEach(function (ty) {
        var v = sv.by[ty.id] || 0;
        h.push('<tr><td class="ty-n"><button type="button" class="ty-link" data-act="nhs" data-id="' + esc(ty.id) + '">' + esc(ty.name) + '</button></td><td class="ty-p">' + pct(v) + '</td><td class="ty-b"><span class="bar" aria-hidden="true">' + bar(v, 12) + '</span></td></tr>');
      });
      h.push('</tbody></table><p class="note">Share of deaths averted in each group. Tap a group for real NHS information on its symptoms.</p>');
    }
    if (causes.length) {
      h.push('<h2>Known causes</h2><ul class="causes">');
      causes.forEach(function (c) { h.push('<li>' + esc(c) + '</li>'); });
      h.push('</ul>');
    }
    ['spread', 'stage', 'hallmarks', 'signatures'].forEach(function (k) { if (has[k]) lines.push(LEDGER_LINES[k]); });
    var allHm = E.hallmarks(state);
    if (state.tech.hallmarks) h.push('<h2>The hallmarks of cancer</h2><p class="note">' + allHm.filter(function (x) { return x.status === 'treated'; }).length + ' treated, ' + allHm.filter(function (x) { return x.status === 'understood'; }).length + ' understood, ' + allHm.filter(function (x) { return x.status === 'unknown'; }).length + ' unknown.</p><ul class="hallmarks">' +
      allHm.map(function (x) { return '<li class="hm-' + x.status + '"><b>' + esc(x.name) + '</b> <span class="tag">' + x.status + '</span><br><span class="note">' + esc(x.text) + '</span></li>'; }).join('') + '</ul>');
    if (lines.length) {
      h.push('<h2>What is understood</h2>');
      lines.forEach(function (l) { h.push('<p>' + esc(l) + '</p>'); });
    }
    if (state.era >= 5) h.push('<p>Research integrity: <span>' + Math.round(state.lab.integrity == null ? 100 : state.lab.integrity) + '%</span> (' + E.integrityText(state) + ')' + (state.lab.falsified ? ', ' + state.lab.falsified + ' figure' + (state.lab.falsified === 1 ? '' : 's') + ' corrected' : '') + '.</p>');
    var n = E.approvedCount(state);
    if (n) h.push('<h2>In practice</h2><p>' + n + ' ' + plural(n, 'therapy', 'therapies') + ' in practice.</p>');
    var lm = approvedList().filter(function (t) { return t.trial; });
    if (lm.length) {
      h.push('<h2>Landmark trials</h2><ol class="nb-entries landmarks">');
      lm.forEach(function (t) { h.push('<li><span class="nb-d">' + t.year + '</span> <b>' + esc(t.trial) + '</b>: ' + esc(t.name) + '</li>'); });
      h.push('</ol>');
    }
    if (E.canPublish(state) || state.legacy.pubs > 0) h.push(legacyHtml());
    else if (E.honourCount(state)) h.push(honoursHtml());
    h.push('<h2>Institution</h2><p>Workers: <span>' + Math.floor(state.pop) + '</span> (housing ' + E.housing(state) + ', idle ' + E.idle(state) + ')</p>' +
      '<p>Patients cured: <span>' + E.fmtInt(Math.floor(state.res.cured || 0)) + '</span></p><p>Discoveries by chance: <span>' + chance + '</span></p>' +
      '<p>Time played: <span data-f="played"></span></p><p>Observations made by hand: <span data-f="clicks"></span></p>');
    if (md === 'bound') h.push('<p class="nb-sign"><span>Signed: <i>(you)</i></span><span>Countersigned: <i>' + esc(signer()) + '</i></span></p>');
    if (md === 'eln') h.push('<p class="nb-sign eln"><span>e-Signed by you · 21 CFR Part 11</span><span data-f="saved"></span></p>');
    h.push('<div class="donate"><h2>The real work</h2><p>The last ward has not been built yet. Research like this is paid for, mostly, by people who give.</p>' +
      '<p><a class="ext" href="' + esc(D.DONATE.url) + '" target="_blank" rel="noopener noreferrer">Donate to ' + esc(D.DONATE.name) + ' \u2197</a></p></div>');
    h.push('<p class="foot">‘Deaths averted’ is a game abstraction, not an epidemiological estimate.</p>');
    var cls = 'ledger nb nb-' + md;
    return '<div class="' + cls + '">' + h.join('') + '</div>';
  }
  function showNhs(id) {
    var ty = null; D.TYPES.forEach(function (t) { if (t.id === id) ty = t; });
    var links = (D.NHS || {})[id]; if (!ty || !links) return;
    var h = ['<p>These links leave the game and open the NHS website in a new tab.</p><ul class="nhs">'];
    links.forEach(function (l) { h.push('<li><a class="ext" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.name) + ' \u2197</a></li>'); });
    h.push('</ul><p class="note">If a symptom worries you, speak to a GP, or call 111. In an emergency, call 999. Outside the UK, contact your local health service. Nothing in this game is medical advice.</p>');
    showModal({ kind: 'notice', kicker: 'NHS information', title: ty.name, body: h.join(''), button: 'Back to the game' });
  }
  function legacyHtml() {
    var g = state.legacy, h = [], team = E.team(state), gr = E.grudge(state);
    h.push('<h2>Collaborators</h2>');
    if (team.length) {
      h.push('<ul class="collabs">');
      team.forEach(function (id) {
        var c = E.collab(id); if (!c) return;
        var extra = id === 'mullis' && g.mullis ? ' Amplifying ' + lc(g.mullis) + ' ×' + E.mullisAmp(state) + '.' : '';
        if (gr === id) extra += ' Franklin’s grudge: halved.';
        if (id === 'franklin' && gr) extra += ' She keeps her photographs to herself.';
        h.push('<li><b>' + esc(c.name) + '</b> — ' + esc(c.short) + esc(extra) + '</li>');
      });
      h.push('</ul>');
    } else h.push('<p>' + (g.pubs ? 'Nobody this run.' : 'Nobody yet. Publish a run to earn citations, and spend them on famous collaborators who stay with you from run to run.') + '</p>');
    h.push('<p class="note">' + g.pubs + ' ' + plural(g.pubs, 'publication', 'publications') + ' · ' + E.fmtInt(g.cites) + ' ' + plural(g.cites, 'citation', 'citations') + ' banked' +
      (E.title(state) ? ' · ' + esc(E.title(state)) : '') + ' · queue: ' + E.queueSlots(state) + ' ' + plural(E.queueSlots(state), 'slot', 'slots') + '</p>' +
      '<p class="note">The queue grows by one slot on reaching ' + joinAnd(E.QUEUE_ERAS.map(function (e) { return D.ERAS[e].name; })) + ', and at your ' + E.QUEUE_PUBS.map(function (n) { return n === 2 ? '2nd' : n + 'th'; }).join(' and ') + ' publication.</p>');
    h.push('<h2>Publication</h2>');
    var c = E.citations(state);
    if (E.canPublish(state)) {
      h.push('<p>Writing this run up now would earn <span>' + c.total + '</span> ' + plural(c.total, 'citation', 'citations') + '.</p>' +
        '<div class="btns"><button type="button" data-act="pub-open">Write it up…</button></div>');
    } else {
      h.push('<p>Nothing worth publishing yet. A run can be written up from ' + esc(D.ERAS[D.LEGACY.publishEra].name) + ' (' + esc(D.ERAS[D.LEGACY.publishEra].span) + ').</p>');
    }
    if (c.bonus > 0) h.push('<p class="note">Includes +' + E.fmtInt(c.bonus) + ' from posters, papers and reviews this run.</p>');
    if (g.history.length) {
      h.push('<ol class="pubs">');
      g.history.slice(-5).reverse().forEach(function (x) {
        h.push('<li><span>No. ' + x.n + '</span> A.D. ' + x.year + ', ' + esc((D.ERAS[x.era] || D.ERAS[0]).name) + ', ' + pct(x.surv || 0) + ' averted: ' + x.cites + ' citations</li>');
      });
      h.push('</ol>');
    }
    if (g.pubs > 0) h.push(endowHtml());
    if (E.honourCount(state)) h.push(honoursHtml());
    h.push(recordsHtml());
    return h.join('');
  }
  function endowHtml() {
    var g = state.legacy, h = ['<h2>Endowments</h2><p class="note">Permanent, bought with banked citations (' + E.fmtInt(g.cites) + ').</p><ul class="endow">'];
    D.ENDOW.forEach(function (e) {
      var lv = E.endowLevel(state, e.id), c = E.endowCost(state, e.id);
      h.push('<li><span><b>' + esc(e.name) + '</b> ' + (lv ? '<span>' + lv + '/' + e.max + '</span>' : '') + '<br><span class="note">' + esc(e.text) + '</span></span>' +
        (c == null ? '<span class="note">complete</span>' : '<button type="button" data-act="endow" data-id="' + e.id + '"' + (g.cites < c ? ' disabled' : '') + '>' + c + ' citations</button>') + '</li>');
    });
    h.push('</ul>');
    return h.join('');
  }
  function honoursHtml() {
    var g = state.legacy, h = ['<h2>Honours</h2><p class="note">' + E.honourCount(state) + ' of ' + D.HONOURS.length + ', each worth ' + D.HONOUR_CITES + ' citations.</p><ul class="honours">'];
    D.HONOURS.forEach(function (x) { if (g.honours[x.id]) h.push('<li class="got"><b>' + esc(x.name) + '</b> \u2014 ' + esc(x.text) + '</li>'); });
    var left = D.HONOURS.length - E.honourCount(state);
    if (left) h.push('<li class="hid"><span class="note">' + left + ' more to find, some of them hidden.</span></li>');
    h.push('</ul>');
    return h.join('');
  }
  function recordsHtml() {
    var r = E.records(state);
    if (!r.runs) return '';
    return '<h2>Records</h2><p>Runs published: <span>' + r.runs + '</span>' +
      (r.fastest != null ? '<br>Fastest to the last ward: <span>' + esc(E.fmtTime(r.fastest)) + '</span>' : '') +
      (r.best ? '<br>Most-cited paper: <span>No. ' + r.best.n + ', ' + r.best.cites + ' citations</span>' : '') +
      '<br>Furthest reached: <span>A.D. ' + r.furthest + '</span></p>';
  }
  function updateLedger() {
    var html = ledgerHtml();
    if (sigs.ledger !== html && (sigs.ledger == null || canRebuild())) { rebuild('ledger', html, html); refs.ledger = fields(el.panels.ledger); }
    var r = refs.ledger || {};
    setText(r.played, E.fmtTime(state.played));
    setText(r.clicks, E.fmtInt(state.clicks || 0));
    var now = Date.now();
    if (r.sync) {
      var bad = NB.hash(String(Math.floor(now / 20000))) % 11 === 0;
      setText(r.sync, bad ? 'Sync failed. Retrying…' : savedAt ? 'Saved ' + E.fmtTime(Math.max(1, (now - savedAt) / 1000)) + ' ago' : 'Not saved');
      setClass(r.sync, 'bad', bad);
    }
    if (r.saved) setText(r.saved, savedAt ? 'Last saved ' + new Date(savedAt).toLocaleTimeString() : '');
  }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function onThisDay() { // a dated moment from the game's history whose day and month are today's
    var hr = new Date().getHours(); if (hr < 5 && !state.seen.candle) state.seen.candle = 1;   // a candle in the dark (honour)
    var now = new Date(), key = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    if (state.seen.otd === key) return;
    state.seen.otd = key;
    if (now.getMonth() === 1 && now.getDate() === 4) {
      showModal({ kind: 'notice', kicker: '4 February', title: 'World Cancer Day', body: '<p>Since 2000, 4 February has been World Cancer Day.</p>' +
        '<p><a class="ext" href="' + esc(D.DONATE.url) + '" target="_blank" rel="noopener noreferrer">Donate to ' + esc(D.DONATE.name) + ' \u2197</a></p>' });
      return;
    }
    var re = new RegExp('\\b' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' (1[5-9]\\d\\d|20[0-2]\\d)\\b'), hits = [];
    D.TECHS.forEach(function (t) { var x = E.techText(t.id), m = re.exec((x.who || '') + ' ' + (x.text || '')); if (m) hits.push({ y: +m[1], name: t.name, who: x.who }); });
    if (!hits.length) return;
    var h = hits[Math.floor(Math.random() * hits.length)];
    toast({ k: 'news', t: 'On this day in ' + h.y + ': ' + h.name + ' \u2014 ' + h.who + '.' });
  }
  function checkPublish() { // the first time a run could be written up, say what publishing is for
    if (state.seen.pub_hint || !E.canPublish(state)) return;
    state.seen.pub_hint = 1;
    if (state.legacy.pubs > 0) return;
    flags.ledger = true;
    showModal({ kind: 'notice', kicker: 'The ' + NB.tabName(state.era), title: 'Worth writing up', body:
      '<p>There is enough here for a paper. Publishing, from the ' + esc(NB.tabName(state.era)) + ', ends this run and earns citations; the further a run gets, the more it earns, and faster.</p>' +
      '<p>Citations recruit collaborators \u2014 Marie Curie, Rosalind Franklin, Barbara McClintock and others \u2014 who stay with you from run to run. Only two can come along at a time, so choose.</p>' +
      '<p class="note">There is no hurry. You can keep going and publish later.</p>' });
  }
  function checkMedium() { // the notebook changes with the era; say so once
    var md = NB.medium(state.era), was = state.seen.nb;
    if (md === 'eln' && state.seen.eln_at == null) state.seen.eln_at = state.played;
    if (was === md) return;
    state.seen.nb = md;
    if (!was || !NB.CHANGE[md]) return;
    flags.ledger = true;
    showModal({ kind: 'notice', kicker: 'The ' + NB.tabName(state.era), title: NB.CHANGE[md].title, body: '<p>' + esc(NB.CHANGE[md].body) + '</p>' });
  }

  // ── requests: Reviewer 2, conferences and the pressures of publishing, and any boost while it lasts
  var OP_BTNS = { grant: ['Submit', 'Let it pass'], review: ['Do the experiment', 'Rebut'], conf: ['Attend', 'Skip'], predatory: ['Submit', 'Decline'], perish: ['Write it up', 'Not yet'], fudge: ['Correct the figure', 'Leave it'] };
  var OP_HEAD = { grant: 'Grant deadline', review: 'Peer review', conf: 'Conference', predatory: 'Journal offer', perish: 'Department', fudge: 'Your data' };
  function qName(q) { var x = q.k === 't' ? E.tech(q.id) : E.building(q.id); return x ? x.name : q.id; }
  function noticesSig() {
    return E.ops(state).map(function (o) { return o.id; }).join(',') + '|' + state.lab.buffs.length + '|' +
      state.queue.map(function (q) { return q.k + q.id; }).join(',') + '/' + E.queueSlots(state);
  }
  function buildNotices() {
    var h = [];
    if (state.queue.length) {
      h.push('<div class="notice queue"><p><b>Queue ' + state.queue.length + '/' + E.queueSlots(state) + '.</b> Bought in order, as soon as each can be afforded. Remove an item here, or tap it again where you queued it.</p><ol>');
      state.queue.forEach(function (q, i) {
        h.push('<li><span class="q-n">' + (i + 1) + '.</span> ' + esc(qName(q)) + ' <span class="left" data-f="q' + i + '"></span>' +
          '<button type="button" class="q-x" data-act="unqueue" data-i="' + i + '">Remove</button></li>');
      });
      h.push('</ol></div>');
    }
    E.ops(state).forEach(function (o) {
      var b = OP_BTNS[o.k] || ['Accept', 'Decline'];
      h.push('<div class="notice k-' + esc(o.k) + '" data-op="' + o.id + '"><p><b>' + esc(OP_HEAD[o.k] || 'Request') + (o.round > 1 ? ', round ' + o.round : '') + '.</b> ' + esc(o.text) +
        ' <span class="left" data-f="left"></span></p><div class="btns"><button type="button" data-act="op-yes" data-id="' + o.id + '">' + esc(b[0]) +
        ' <span class="cost" data-f="cost">' + costSkel(o.cost) + '</span>' + (D.LAB.integrityCost[o.k] ? ' <span class="cost">\u2212' + D.LAB.integrityCost[o.k] + ' integrity</span>' : '') + '</button><button type="button" data-act="op-no" data-id="' + o.id + '">' + esc(b[1]) + '</button></div>' +
        (o.k === 'fudge' ? '<p class="note">If it is found out when you publish, the paper is retracted and loses half its citations.</p>' : '') + '</div>');
    });
    state.lab.buffs.forEach(function (b, i) {
      h.push('<p class="notice buff" data-buff="' + i + '">' + (b.r === 'patients' ? 'Conference contacts: patients' : 'Boost: ' + esc(lc(b.r))) + ' ×' + b.m + ' <span class="left" data-f="left"></span></p>');
    });
    return h.join('');
  }
  function updateNotices() {
    var sig = noticesSig();
    if (sigs.notices !== sig && (sigs.notices == null || canRebuild())) {
      el.notices.innerHTML = buildNotices(); sigs.notices = sig;
      refs.notices = { ops: {}, buffs: [] };
      var list = el.notices.querySelectorAll('[data-op]'), i;
      for (i = 0; i < list.length; i++) { var f = fields(list[i]); refs.notices.ops[list[i].getAttribute('data-op')] = { f: f, p: partsOf(f.cost), yes: list[i].querySelector('[data-act="op-yes"]') }; }
      list = el.notices.querySelectorAll('[data-buff]');
      for (i = 0; i < list.length; i++) refs.notices.buffs.push(fields(list[i]));
    }
    setHidden(el.notices, !E.ops(state).length && !state.lab.buffs.length && !state.queue.length);
    var r = refs.notices; if (!r) return;
    if (state.queue.length) {
      var rates = E.rates(state, 0), qf = fields(el.notices.querySelector('.notice.queue') || el.notices);
      state.queue.forEach(function (q, i) {
        var cost = q.k === 't' ? E.techCost(E.tech(q.id), state) : E.buildingCost(state, E.building(q.id)), sec = eta(cost, rates);
        var over = E.costParts(state, cost).some(function (p) { return p.overCap; });
        setText(qf['q' + i], i > 0 ? 'waiting its turn' : E.canAfford(state, cost) ? 'now' : over ? 'needs storage' : sec === Infinity ? 'not at current rates' : etaText(sec));
      });
    }
    E.ops(state).forEach(function (o) {
      var x = r.ops[o.id]; if (!x) return;
      paintCost(x.p, o.cost);
      setText(x.f.left, E.fmtTime(Math.max(0, o.exp - state.played)) + ' left');
      setDisabled(x.yes, !E.canAfford(state, o.cost));
    });
    state.lab.buffs.forEach(function (b, i) { if (r.buffs[i]) setText(r.buffs[i].left, E.fmtTime(Math.max(0, b.until - state.played)) + ' left'); });
  }

  // ── publishing: write the run up, recruit, choose who comes along, begin again
  var pubm = null;
  function openPublish() {
    if (!E.canPublish(state)) return;
    var g = state.legacy;
    pubm = { team: E.team(state).filter(function (id) { return g.rec[id]; }).slice(0, E.slots(state)), rec: [], mullis: g.mullis || 'reagents', confirm: 0, oa: false };
    showModal({ kind: 'pub', title: 'Write it up', body: pubHtml, button: 'Not yet' });
  }
  function pubAvail() {
    var spent = 0; pubm.rec.forEach(function (id) { spent += E.collab(id).cost; });
    return state.legacy.cites + E.citations(state).total - spent;
  }
  function pubOwned(id) { return !!state.legacy.rec[id] || pubm.rec.indexOf(id) >= 0; }
  function pubHtml() {
    var c = E.citations(state), g = state.legacy, h = [], slots = E.slots(state), avail = pubAvail(), team = pubm.team;
    var sv = E.survival(state).overall;
    var rows = [['Furthest era: ' + D.ERAS[state.era].name, 3 * state.era * state.era], ['Therapies in practice', 1.5 * E.approvedCount(state)],
      ['Deaths averted (' + pct(sv) + ')', 250 * sv * sv], ['Posters, papers and reviews', c.bonus - Math.floor(state.res.anomalies || 0) * D.ANOMALY.cites], ['Unspent anomalies (' + E.fmtInt(state.res.anomalies || 0) + ')', Math.floor(state.res.anomalies || 0) * D.ANOMALY.cites]];
    if (state.won) rows.push(['The last ward', 150]);
    h.push('<p>Publishing ends this run. The institution, its workers, its stores and its discoveries stay behind in ' + E.year(state) + '; you begin again in 1543 with a new notebook. What you keep is your name: citations, collaborators and your title.</p>');
    h.push('<table class="gain"><tbody>');
    rows.forEach(function (r) { if (r[1] > 0) h.push('<tr><td>' + esc(r[0]) + '</td><td>+' + E.fmt(r[1]) + '</td></tr>'); });
    if (c.credit < 1) h.push('<tr><td>Rosalind Franklin’s share of the credit</td><td>×' + c.credit + '</td></tr>');
    if (c.mult > 1) h.push('<tr><td>Cited by everyone who follows</td><td>×' + c.mult + '</td></tr>');
    if (c.integ < 1) h.push('<tr><td>Research integrity (' + Math.round(state.lab.integrity == null ? 100 : state.lab.integrity) + '%)</td><td>×' + c.integ.toFixed(2) + '</td></tr>');
    if (pubm && pubm.oa) h.push('<tr><td>Open access</td><td>×1.25 for ' + E.fmtInt(E.apc(state)) + ' coin</td></tr>');
    h.push('<tr class="tot"><td>Citations</td><td>' + c.total + '</td></tr></tbody></table>');
    h.push('<p class="note">To spend: <span>' + E.fmtInt(avail) + '</span> (' + E.fmtInt(g.cites) + ' banked + ' + c.total + ' from this paper). ' +
      'Collaborators: ' + team.length + ' of ' + slots + ' slots' + (slots < D.LEGACY.slotsAfterWin ? '; a third opens at your third publication, or once you have won.' : '.') + ' Citations you do not spend here stay banked for endowments in the Ledger.</p>');
    h.push('<div class="collab-list">');
    D.COLLABS.forEach(function (x) {
      var owned = pubOwned(x.id), on = team.indexOf(x.id) >= 0, pending = pubm.rec.indexOf(x.id) >= 0, block = '';
      if (!on && owned) {
        var trial = team.concat([x.id]);
        if (trial.length > slots) block = 'No free slot.';
        else if (trial.indexOf('franklin') >= 0 && trial.indexOf('watson') >= 0 && trial.indexOf('crick') >= 0) block = x.id === 'franklin' ? 'Will not work with Watson and Crick together.' : 'Franklin will not work with Watson and Crick together.';
      }
      h.push('<div class="collab' + (on ? ' on' : '') + '"><p class="c-name"><b>' + esc(x.name) + '</b> <span class="note">' + esc(x.life) + '</span></p>' +
        '<p>' + esc(x.short) + '</p><p class="note">' + esc(x.text) + (x.grudge ? ' ' + esc(x.grudge) : '') + '</p>' +
        (x.bio ? '<p class="c-bio">' + esc(x.bio) + '</p>' : ''));
      if (x.id === 'mullis' && on) {
        h.push('<p><label for="pub-mullis">Amplify</label> <select id="pub-mullis">');
        D.MULLIS_RES.forEach(function (r) {
          if (!E.resource(r)) return;
          h.push('<option value="' + r + '"' + (r === pubm.mullis ? ' selected' : '') + '>' + esc(E.resource(r).name) + '</option>');
        });
        h.push('</select></p>');
      }
      h.push('<div class="btns">');
      if (!owned) h.push('<button type="button" data-act="pub-rec" data-id="' + x.id + '"' + (avail < x.cost ? ' disabled' : '') + '>Recruit · ' + x.cost + ' citations</button>');
      else {
        h.push('<button type="button" data-act="pub-team" data-id="' + x.id + '"' + (block ? ' disabled' : '') + '>' + (on ? 'In the team ✓' : 'Bring along') + '</button>');
        if (pending) h.push('<button type="button" data-act="pub-rec" data-id="' + x.id + '">Undo recruit</button>');
      }
      h.push('</div>' + (block ? '<p class="note">' + esc(block) + '</p>' : '') + '</div>');
    });
    h.push('</div>');
    if (state.era >= 6) h.push('<p><label><input type="checkbox" id="pub-oa"' + (pubm.oa ? ' checked' : '') + (state.res.coin < E.apc(state) ? ' disabled' : '') + '> Open access: pay <span>' + E.fmtInt(E.apc(state)) + '</span> coin for ×1.25 citations</label></p>');
    if (pubm.confirm === 0) h.push('<div class="btns"><button type="button" data-act="pub-go">Publish</button></div>');
    else h.push('<p class="note err">This run ends now. Publish and begin again in 1543?</p><div class="btns"><button type="button" data-act="pub-go">Yes, publish</button><button type="button" data-act="pub-cancel">Cancel</button></div>');
    return h.join('');
  }
  function pubRender() {
    if (!pubm || !modalNow || modalNow.kind !== 'pub') return;
    var y = el.mBody.scrollTop; el.mBody.innerHTML = pubHtml(); el.mBody.scrollTop = y;
  }
  function pubAct(act, id) {
    if (!pubm) return;
    var i;
    if (act === 'pub-rec') {
      i = pubm.rec.indexOf(id);
      if (i >= 0) { pubm.rec.splice(i, 1); var j = pubm.team.indexOf(id); if (j >= 0) pubm.team.splice(j, 1); }
      else if (E.collab(id) && !state.legacy.rec[id] && pubAvail() >= E.collab(id).cost) {
        pubm.rec.push(id);
        var trial = pubm.team.concat([id]);
        if (trial.length <= E.slots(state) && E.teamOk(trial, { rec: (function () { var o = {}; trial.forEach(function (x) { o[x] = 1; }); return o; })() })) pubm.team.push(id);
      }
    } else if (act === 'pub-team') {
      i = pubm.team.indexOf(id);
      if (i >= 0) pubm.team.splice(i, 1); else pubm.team.push(id);
    } else if (act === 'pub-cancel') pubm.confirm = 0;
    else if (act === 'pub-go') {
      if (pubm.confirm === 0) pubm.confirm = 1;
      else {
        var sel = $('pub-mullis'); if (sel) pubm.mullis = sel.value;
        var cites = E.citations(state).total, n2 = E.publish(state, pubm.team, pubm.mullis, Date.now(), pubm.rec, pubm.oa);
        if (!n2) { pubm.confirm = 0; pubRender(); return; }
        markSeenAll(n2);
        pubm = null; closeAllModals(); adopt(n2, false); save();
        var names = E.team(state).map(function (x) { return E.collab(x).name; });
        showModal({ kind: 'notice', kicker: 'Publication ' + state.legacy.pubs, title: 'In print', body: '<p>' + cites + ' citations. ' +
          (names.length ? joinAnd(names) + ' ' + (names.length === 1 ? 'comes' : 'come') + ' with you.' : 'You start again alone.') +
          (E.title(state) ? ' You are now ' + esc(E.title(state)) + '.' : '') + '</p><p>' + esc(D.ERAS[0].intro) + '</p>' });
        return;
      }
    }
    pubRender();
  }
  function markSeenAll(s) { var keep = state; state = s; markSeen('work'); state = keep; }

  // ── Journal
  function logLi(e) {
    return '<li class="k-' + esc(e.k || 'tech') + '"><span class="y">' + esc(e.y == null ? '' : e.y) + '</span><span class="t">' + esc(logText(e.t)) + '</span></li>';
  }
  function updateJournal() {
    var log = state.log, n = log.length, last = n ? log[n - 1] : null;
    var sig = n + '|' + (last ? last.y + last.k + last.t.length : '');
    if (sigs.journal === sig && refs.journal === last) return;
    var h = ['<ol class="list log">'];
    for (var i = n - 1; i >= 0; i--) h.push(logLi(log[i]));
    h.push('</ol>');
    if (!n) h.push('<p class="note">Nothing recorded yet.</p>');
    rebuild('journal', sig, h.join(''));
    refs.journal = last;
  }

  // ── journal watcher: toasts and tab markers for things that happen by themselves
  function syncLog() { lastLog = state.log.length ? state.log[state.log.length - 1] : null; }
  function processLog() {
    var log = state.log, n = log.length, last = n ? log[n - 1] : null;
    if (last === lastLog) return;
    var at = lastLog ? log.lastIndexOf(lastLog) : -1, fresh = (lastLog && at >= 0) ? log.slice(at + 1) : [];
    lastLog = last;
    var show = null;
    fresh.forEach(function (e) {
      if (e.k !== 'approval' && e.k !== 'trial' && e.k !== 'fail' && e.k !== 'news' && !LAB_KINDS[e.k]) return;
      if (active !== 'journal') flags.journal = true;
      if ((e.k === 'approval' || e.k === 'trial' || e.k === 'fail') && active !== 'clinic') flags.clinic = true;
      show = e;
    });
    if (show) toast(show);
  }
  var toastFull = '', toastShort = '';
  function toastHide(ms) {
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; toastTimer = null; }, ms);
  }
  function toast(e) { // the first sentence; tap to read the rest
    var t = (e.k === 'news' && e.y ? e.y + '. ' : '') + logText(e.t), cut = t.indexOf('. ', e.k === 'news' && e.y ? String(e.y).length + 2 : 0);
    toastFull = t; toastShort = cut > 0 && cut < t.length - 2 ? t.slice(0, cut + 1) : t;
    var more = toastShort !== toastFull;
    el.toast.textContent = toastShort + (more ? ' \u25b8' : '');
    el.toast.setAttribute('data-act', 'toast'); el.toast.setAttribute('aria-expanded', 'false');
    setClass(el.toast, 'more', more);
    el.toast.hidden = false;
    toastHide(Math.min(12000, 4000 + 50 * toastShort.length));
  }
  function toastToggle() {
    var open = el.toast.getAttribute('aria-expanded') !== 'true';
    if (!open) { el.toast.hidden = true; if (toastTimer) clearTimeout(toastTimer); toastTimer = null; return; }
    el.toast.textContent = toastFull; el.toast.setAttribute('aria-expanded', 'true');
    toastHide(Math.min(30000, 6000 + 60 * toastFull.length));
  }

  // ── modals (queued; one at a time)
  function showModal(m) { modalQueue.push(m); if (!modalNow) nextModal(); }
  function nextModal() {
    modalNow = modalQueue.shift() || null;
    if (!modalNow) { el.modal.hidden = true; el.modal.setAttribute('data-kind', ''); menu = null; return; }
    var m = modalNow;
    if (m.kind !== 'menu') menu = null;
    setHidden(el.mKicker, !m.kicker); el.mKicker.textContent = m.kicker || '';
    el.mTitle.textContent = m.title || '';
    el.mBody.innerHTML = typeof m.body === 'function' ? m.body() : (m.body || '');
    el.mBody.scrollTop = 0;
    el.mFoot.innerHTML = '<button type="button" data-act="modal-close">' + esc(m.button || 'Continue') + '</button>';
    el.modal.setAttribute('data-kind', m.kind || '');
    el.modal.hidden = false;
    try { el.mFoot.firstChild.focus(); } catch (e) { /* focus is a nicety */ }
  }
  function closeModal() { if (modalNow && modalNow.kind === 'pub') pubm = null; if (modalNow) nextModal(); }
  function closeAllModals() { modalQueue = []; modalNow = null; menu = null; pubm = null; el.modal.hidden = true; el.modal.setAttribute('data-kind', ''); }

  /* opened: index of the era this discovery opened, or null. chance: found by the engine during play (t.auto). */
  function announce(t, opened, chance) {
    var tx = E.techText(t.id), fx = E.effectText(t), h = [];
    if (chance) h.push('<h3 class="m-name">' + esc(t.name) + '</h3>');
    if (tx.who) h.push('<p class="m-who">' + esc(tx.who) + '</p>');
    if (tx.text) h.push('<p>' + esc(tx.text) + '</p>');
    if (fx) h.push('<p class="m-fx">' + esc(fx) + '</p>');
    if (D.REFS && D.REFS[t.id]) h.push('<p class="note">First published in: ' + esc(D.REFS[t.id]) + '.</p>');
    if (opened != null) {
      var e = D.ERAS[opened];
      h.push('<div class="m-era"><p class="note">A new era</p><h4>' + esc(e.name) +
        '<span class="g-span">' + esc(e.span) + '</span></h4><p>' + esc(e.intro) + '</p></div>');
    }
    showModal({ kind: opened != null ? 'era' : chance ? 'discovery' : 'big',
      kicker: (chance ? 'By chance \u00b7 ' : '') + (t.spec ? 'Speculative \u00b7 ' : '') + 'A.D. ' + t.year,
      title: chance ? 'Discovery' : t.name, body: h.join('') });
  }
  /* Engine.takeFound returns every technology acquired since the last call, bought ones included; only chance
     discoveries (t.auto) are announced here, since purchases are announced where they are made. */
  function announceQueued() {
    E.takeQueued(state).forEach(function (x) {
      var t = E.tech(x.id); if (!t) return;
      delete state.seen['t.' + x.id];
      if (t.big || x.opened != null) announce(t, x.opened, false);
      else toast({ k: 'news', t: 'From the queue: ' + t.name + '.' });
      if (x.opened != null) lastEra = state.era;
    });
  }
  function announceFound() {
    announceQueued();
    var ids = E.takeFound(state), era = lastEra;
    ids.forEach(function (id) {
      var t = E.tech(id);
      if (!t || !t.auto) return;
      var opened = t.opens != null && t.opens > era ? t.opens : null;
      if (opened != null) era = opened;
      announce(t, opened, true);
      delete state.seen['t.' + id];
      if (active !== 'research') flags.research = true;
    });
    lastEra = state.era;
  }
  function showAway(res) {
    var h = [], any = false, list = res.entries || [], MAXE = 40, rows = [];
    h.push('<p>Time credited: <span>' + esc(E.fmtTime(res.seconds)) + '</span>.' +
      (res.capped ? ' You were gone longer; at most ' + esc(E.fmtTime(res.cap || E.OFFLINE_CAP)) + ' are credited.' : '') + '</p>');
    if (res.bonus > 1) h.push('<p class="note">Marie Curie\u2019s sources kept decaying while you were gone: <span>+' + esc(E.fmtTime(res.bonus)) + '</span> more.</p>');
    D.RES.forEach(function (x) {
      var r = x.id; if (!(res.gained && res.gained[r] > 0)) return;
      var shown = fmtRes(r, res.gained[r]);
      if (shown === '0') return;
      any = true; rows.push('<tr><td>' + rn(r, x.name) + '</td><td>+' + esc(shown) + '</td></tr>');
    });
    h.push(any ? '<table class="gain"><tbody>' + rows.join('') + '</tbody></table>' : '<p class="note">Nothing was produced.</p>');
    if (list.length) {
      h.push('<h3>Meanwhile</h3><ol class="list log">');
      list.slice(-MAXE).reverse().forEach(function (e) { h.push(logLi(e)); });
      h.push('</ol>');
      if (list.length > MAXE) h.push('<p class="note">And ' + (list.length - MAXE) + ' earlier entries; see the Journal.</p>');
    }
    showModal({ kind: 'away', title: 'While you were away', body: h.join('') });
  }
  function epilogue() {
    var n = E.approvedCount(state), lm = approvedList().filter(function (t) { return t.trial; }).length, first = approvedList()[0];
    var team = E.team(state).map(function (x) { return E.collab(x).name; });
    return '<h3>This run</h3><p>' + n + ' therapies in practice, ' + lm + ' proven in landmark trials' + (first ? '; the first, ' + esc(lcFirst(first.name)) + ', in ' + first.year : '') + '. ' +
      pct(E.survival(state).overall) + ' of deaths averted. ' + (team.length ? 'With ' + esc(joinAnd(team)) + '.' : 'Alone.') + '</p>';
  }
  function checkWin() {
    if (!state.won || state.seen.win_shown) return;
    state.seen.win_shown = 1;
    var took = E.fmtTime(state.wonAt > 0 ? state.wonAt : state.played);
    showModal({ kind: 'win', title: 'The last ward', body: '<p>Cancer has not vanished. Cells still divide, and sometimes err. ' +
      'But a diagnosis is no longer a sentence: it is found early, read completely, and answered within the week. ' +
      'It took you ' + esc(took) + ' and everyone else about five centuries. Everything before The Frontier in this game happened. ' +
      'What came after has not happened yet.</p>' + epilogue() +
      '<p class="note">You can publish this run from the ' + esc(NB.tabName(state.era)) + ' for a large haul of citations. From now on every run has a third collaborator slot.</p>' });
  }

  // ── menu
  function openMenu() {
    if (menu) return;
    menu = { exp: '', imp: '', impMsg: '', pending: null, reset: 0, msg: '', copyMsg: '', devMsg: '' };
    dev.taps = 0;
    showModal({ kind: 'menu', title: 'Menu', body: menuHtml, button: 'Close' });
  }
  function menuHtml() {
    var h = [], m = menu;
    h.push('<div class="menu-sec"><div class="btns"><a class="btn-link" href="wiki.html" data-act="m-wiki">Wiki</a></div>' +
      '<p class="note">Every era, discovery, therapy, collaborator and honour. Your game is saved before it opens.</p></div>');
    h.push('<div class="menu-sec"><div class="btns"><button type="button" data-act="m-save">Save now</button></div>' +
      '<p class="note" id="m-savemsg">' + esc(m.msg || (storageOk
        ? 'The game saves itself every 15 seconds' + (savedAt ? '; last saved at ' + new Date(savedAt).toLocaleTimeString() : '') + '.'
        : 'This browser is not letting the game save (private browsing?). Use Export to keep your progress.')) + '</p></div>');
    h.push('<div class="menu-sec"><div class="btns"><button type="button" data-act="m-export">Export save</button>' +
      (m.exp ? '<button type="button" data-act="m-copy">Copy</button>' : '') + '</div>' +
      (m.exp ? '<textarea id="m-exp" readonly rows="4" aria-label="Save text">' + esc(m.exp) + '</textarea>' +
        '<p class="note" id="m-copymsg">' + esc(m.copyMsg || 'Keep this text somewhere safe; paste it under Import to restore the game.') + '</p>' : '') + '</div>');
    h.push('<div class="menu-sec"><label for="m-imp">Import save</label>' +
      '<textarea id="m-imp" rows="4" placeholder="Paste a save here" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">' + esc(m.imp) + '</textarea>');
    if (m.pending) {
      h.push('<p class="note" id="m-impmsg">Replace the current game (A.D. ' + E.year(state) + ', ' + esc(E.fmtTime(state.played)) + ' played) with the pasted one (A.D. ' +
        E.year(m.pending) + ', ' + esc(E.fmtTime(m.pending.played)) + ' played)? The current game will be lost.</p>' +
        '<div class="btns"><button type="button" data-act="m-import-no">Cancel</button><button type="button" data-act="m-import-yes">Replace current game</button></div>');
    } else {
      h.push('<div class="btns"><button type="button" data-act="m-import">Import</button></div>' +
        (m.impMsg ? '<p class="note err" id="m-impmsg">' + esc(m.impMsg) + '</p>' : ''));
    }
    h.push('</div><div class="menu-sec">');
    if (m.reset === 0) h.push('<div class="btns"><button type="button" data-act="m-reset">Hard reset</button></div>');
    else if (m.reset === 1) h.push('<p class="note err" id="m-resetmsg">Erase this game, and every publication, citation and collaborator, and begin again in 1543? (To keep them, publish from the ' + esc(NB.tabName(state.era)) + ' instead.)</p>' +
      '<div class="btns"><button type="button" data-act="m-reset-no">Cancel</button><button type="button" data-act="m-reset">Erase\u2026</button></div>');
    else h.push('<p class="note err" id="m-resetmsg">There is no undo. ' + esc(E.fmtTime(state.played)) + ' of play will be gone.</p>' +
      '<div class="btns"><button type="button" data-act="m-reset">Yes, erase everything</button><button type="button" data-act="m-reset-no">Cancel</button></div>');
    h.push('</div><div class="menu-sec"><h3>About</h3>' +
      '<p><a class="ext" href="' + esc(D.DONATE.url) + '" target="_blank" rel="noopener noreferrer">Donate to ' + esc(D.DONATE.name) + ' \u2197</a></p>' +
      '<p>Everything before \u2018The Frontier\u2019 is drawn from the historical record. The Frontier is speculation. This is a game, not medical advice.</p>' +
      '<div class="btns"><button type="button" data-act="m-update">Check for updates</button></div>' +
      (m.updMsg ? '<p class="note" id="m-updmsg">' + esc(m.updMsg) + '</p>' : '') +
      '<p class="note" id="m-version" data-act="m-ver">The Long Cure, version ' + VERSION + '</p>' +
      (m.devMsg ? '<p class="note" id="m-devmsg">' + esc(m.devMsg) + '</p>' : '') + '</div>');
    return h.join('');
  }
  function menuRender() {
    if (!menu) return;
    var ta = $('m-imp'); if (ta) menu.imp = ta.value;
    var y = el.mBody.scrollTop;
    el.mBody.innerHTML = menuHtml();
    el.mBody.scrollTop = y;
  }
  function copyExport() {
    var ta = $('m-exp'), done = false;
    if (!ta) return;
    function say(ok) {
      menu.copyMsg = ok ? 'Copied.' : 'Could not copy automatically; select the text and copy it by hand.';
      var p = $('m-copymsg'); if (p) p.textContent = menu.copyMsg;
    }
    try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); } catch (e) { /* selection is best effort */ }
    try { done = typeof doc.execCommand === 'function' && doc.execCommand('copy'); } catch (e2) { done = false; }
    if (done) { say(true); return; }
    if (window.navigator.clipboard && window.navigator.clipboard.writeText) {
      window.navigator.clipboard.writeText(ta.value).then(function () { if (menu) say(true); }, function () { if (menu) say(false); });
    } else say(false);
  }
  function menuAct(act) {
    var m = menu; if (!m) return;
    if (act === 'm-save') { m.msg = save() ? 'Saved.' : 'Could not save: storage is unavailable (private browsing?). Use Export instead.'; }
    else if (act === 'm-export') { state.t = Date.now(); m.exp = b64encode(E.serialize(state)); m.copyMsg = ''; }
    else if (act === 'm-copy') { copyExport(); return; }
    else if (act === 'm-import') {
      var ta = $('m-imp'); m.imp = ta ? ta.value : m.imp; m.pending = null;
      try { m.pending = parseSave(m.imp); m.impMsg = ''; }
      catch (e) { m.impMsg = 'That is not a readable save; nothing was changed.'; }
    }
    else if (act === 'm-import-no') { m.pending = null; m.impMsg = ''; }
    else if (act === 'm-import-yes') {
      if (m.pending) { var s = m.pending; closeAllModals(); adopt(s, true); save(); }
      return;
    }
    else if (act === 'm-reset') {
      if (m.reset < 2) m.reset++;
      else { closeAllModals(); store.del(SAVE_KEY); adopt(freshState(), false); save(); return; }
    }
    else if (act === 'm-reset-no') m.reset = 0;
    else if (act === 'm-wiki') { save(); return; }
    else if (act === 'm-update') { forceUpdate(); m.updMsg = 'Saving and fetching the latest version\u2026'; }
    else if (act === 'm-ver') {
      dev.taps++;
      if (dev.taps < 5) return;
      dev.taps = 0;
      if (devFromUrl()) m.devMsg = 'Developer controls are on (set by the page address).';
      else if (dev.on) { store.del(DEV_KEY); setDev(false); m.devMsg = 'Developer controls off.'; }
      else { store.set(DEV_KEY, '1'); setDev(true); m.devMsg = 'Developer controls on.'; }
    }
    menuRender();
  }

  /* Save, drop the offline copy, ask the service worker for a new version, and reload from the network. Saves are in
     localStorage, which this does not touch. */
  function forceUpdate() {
    save();
    var jobs = [];
    try {
      if (window.caches && caches.keys) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.update().catch(function () {}); })); }));
    } catch (e) { /* reload anyway */ }
    Promise.all(jobs).catch(function () {}).then(function () { window.location.reload(); });
  }
  // ── persistence
  function save() {
    if (!state) return false;
    state.t = Date.now();
    lastSave = state.t;
    storageOk = store.set(SAVE_KEY, E.serialize(state));
    if (storageOk) savedAt = state.t;
    return storageOk;
  }
  function adopt(s, credit) { // make s the running game; optionally credit the time since it was saved
    state = s;
    if (el.toast) el.toast.hidden = true;
    sigs = {}; refs = {}; flags = {}; scrollPos = {}; if (el.notices) { el.notices.innerHTML = ''; }
    open.disc = false; open.practice = false;
    active = 'work';
    lastEra = s.era; lastPop = Math.floor(s.pop || 0);
    TABS.forEach(function (t) { setHidden(el.panes[t.id], t.id !== 'work'); });
    var away = (Date.now() - s.t) / 1000;
    if (credit && s.t > 0 && away > 10) showAway(E.offline(state, away));
    syncLog();
    lastTick = Date.now();
    refresh();
    el.scroll.scrollTop = 0;
  }
  function load() { // returns true when a stored game was restored
    var str = store.get(SAVE_KEY), s = null;
    if (str) {
      try { s = parseSave(str); }
      catch (e) {
        store.set(SAVE_KEY + '.unreadable', str);   // keep the bytes; never silently destroy a save
        adopt(freshState(), false);
        showModal({ kind: 'notice', title: 'Saved game unreadable', body: '<p>The game saved on this device could not be read, so a new one has begun. The old data has been set aside, not deleted.</p>' });
        return false;
      }
    }
    if (!s) { adopt(freshState(), false); return false; }
    adopt(s, true);
    return true;
  }

  // ── rendering
  function refresh() {
    if (!state) return;
    announceFound();
    var F = flowsNow();
    processLog();
    watchPop();
    checkMedium();
    checkPublish();
    onThisDay();
    updateHeader();
    updateNotices();
    updateResources(F);
    updateTabs();
    if (active === 'work') updateWork(F);
    else if (active === 'staff') updateStaff(F);
    else if (active === 'research') updateResearch(F);
    else if (active === 'clinic') updateClinic(F);
    else if (active === 'ledger') updateLedger();
    else updateJournal();
    checkWin();
  }

  // ── time
  function loop() {
    if (!state) return;
    var now = Date.now(), dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt > 5) {                        // the tab was in the background or the phone was locked
      var res = E.offline(state, dt);
      if (dt > 60) { syncLog(); showAway(res); }
    } else if (dt > 0) {
      var game = dt * (dev.on ? dev.speed : 1), n = Math.max(1, Math.ceil(game / DEV_MAX_STEP - 1e-9)), sub = game / n;
      for (var i = 0; i < n; i++) E.tick(state, sub);   // at most 5 game-seconds per tick, whatever the speed
    }
    if (now - lastSave >= 15000) save();
    refresh();
  }
  // ── developer controls
  function devFromUrl() {
    var l = window.location || {};
    return /[?&]dev(=|&|$)/.test(l.search || '') || /^#dev\b/.test(l.hash || '');
  }
  function setDev(on) {
    dev.on = !!on;
    if (!dev.on) dev.speed = 1;
    setHidden(el.devbar, !dev.on);
    setClass($('app'), 'dev', dev.on);
    updateDev();
  }
  function updateDev() {
    if (!el.devbar || !dev.on) return;
    setText(el.devSpeed, 'Dev \u00b7 ' + dev.speed + '\u00d7');
    var bs = el.devbar.querySelectorAll('[data-act="dev-speed"]');
    for (var i = 0; i < bs.length; i++) setClass(bs[i], 'on', +bs[i].getAttribute('data-n') === dev.speed);
  }
  function devSkip(seconds) { // credit game time at once, without the away modal
    E.offline(state, seconds);
    syncLog();
    lastTick = Date.now();
    toast({ k: 'news', t: 'Skipped ' + E.fmtTime(seconds) + ' of game time.' });
  }
  function step(seconds) { // tests and debugging: advance the engine without waiting
    seconds = +seconds || 0;
    if (seconds > 0) {
      var n = Math.min(200000, Math.max(1, Math.ceil(seconds))), dt = seconds / n;
      for (var i = 0; i < n; i++) E.tick(state, dt);
    }
    lastTick = Date.now();
    refresh();
  }

  // ── input (one delegated listener; data-act names the action)
  function onClick(ev) {
    press.down = false; press.until = 0;
    var t = ev.target;
    if (!t || !t.closest) return;
    var b = t.closest('[data-act]');
    if (!b || b.disabled) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
    if (act === 'toast') { toastToggle(); return; }
    if (act === 'tab') { switchTab(id); return; }
    if (act === 'menu') openMenu();
    else if (act === 'modal-close') closeModal();
    else if (act.slice(0, 2) === 'm-') menuAct(act);
    else if (act === 'observe') { E.observe(state); if (state.res.notes > 0) state.seen.notes = 1; }
    else if (act === 'build') { if (E.buyBuilding(state, id)) state.seen['b.' + id] = 1; }
    else if (act === 'craft') { if (E.craft(state, id, +b.getAttribute('data-n') || 1)) state.seen['c.' + id] = 1; }
    else if (act === 'assign') { if (E.assign(state, id, +b.getAttribute('data-n') || 0)) state.seen['j.' + id] = 1; }
    else if (act === 'fold') {
      var key = b.getAttribute('data-key');
      if (key === 'disc' || key === 'practice') open[key] = !open[key];
      else state.seen[key] = (b.getAttribute('aria-expanded') === 'true') ? 2 : 1;
    }
    else if (act === 'tech') {
      var tech = E.tech(id), eraBefore = state.era;
      if (tech && E.buyTech(state, id)) {
        delete state.seen['t.' + id];
        if (tech.big || state.era !== eraBefore) announce(tech, state.era !== eraBefore ? state.era : null, false);
        lastEra = state.era;
      }
    }
    else if (act === 'trial') {
      var h = E.therapy(id);
      if (h) { if (E.startTrial(state, id, +b.getAttribute('data-k') || 0)) state.seen['h.' + id] = 1; }
    }
    else if (act === 'stop') E.stopTrial(state, id);
    else if (act === 'queue') {
      var qk = b.getAttribute('data-k'), qi = E.queued(state, qk, id);
      if (qi >= 0) E.dequeue(state, qi);
      else E.enqueue(state, qk, id);
    }
    else if (act === 'unqueue') E.dequeue(state, +b.getAttribute('data-i'));
    else if (act === 'nhs') showNhs(id);
    else if (act === 'endow') E.endow(state, id);
    else if (act === 'theories') { openTheories = !openTheories; sigs.ledger = null; }
    else if (act === 'jinfo') { openJobs[id] = !openJobs[id]; b.setAttribute('aria-expanded', openJobs[id] ? 'true' : 'false'); }
    else if (act === 'insight') E.buyInsight(state, id);
    else if (act === 'op-yes') E.opAccept(state, +id);
    else if (act === 'op-no') E.opDecline(state, +id);
    else if (act === 'pub-open') openPublish();
    else if (act.slice(0, 4) === 'pub-') { pubAct(act, id); return; }
    else if (act === 'eln-fill') {
      var fld = elnRequired();
      if (fld) { state.seen.eln_req = (state.seen.eln_req || 0) + 1; toast({ k: 'news', t: fld + ' saved. ' + (elnRequired() ? 'Another required field has appeared.' : 'All required fields complete. For now.') }); }
    }
    else if (act === 'dev-speed') { if (dev.on) { dev.speed = +b.getAttribute('data-n') || 1; lastTick = Date.now(); updateDev(); } }
    else if (act === 'dev-skip') { if (dev.on) devSkip(3600); }
    refresh();
  }
  function pressDown() { press.down = true; press.at = Date.now(); }
  function pressUp(ms) { return function () { press.down = false; press.until = Date.now() + ms; }; }

  // ── start
  function init() {
    installColours();
    el.scroll = doc.scrollingElement || doc.documentElement;   // the page scrolls, not a panel (see style.css)
    el.year = $('h-year'); el.era = $('h-era'); el.span = $('h-span'); el.line = $('h-line');
    el.resBox = $('res'); el.toast = $('toast'); el.notices = $('notices');
    el.devbar = $('devbar'); el.devSpeed = $('dev-speed');
    el.modal = $('modal'); el.mKicker = $('m-kicker'); el.mTitle = $('m-title'); el.mBody = $('m-body'); el.mFoot = $('m-foot');
    el.panels = {}; el.panes = {}; el.tabs = {}; el.res = {};
    var tabBar = $('tabs'), body = $('res-body');
    TABS.forEach(function (t) {
      el.panes[t.id] = el.panels[t.id] = $('p-' + t.id);
      if (t.id === 'work') { // Observe lives outside the part that is rebuilt, so it is never replaced under a finger
        el.panes.work.innerHTML = '<button type="button" class="observe" data-act="observe"><span class="o-main">Observe</span><span class="o-sub" data-f="yield"></span></button><div id="p-work-list"></div>';
        el.panels.work = $('p-work-list'); el.obsYield = el.panes.work.querySelector('[data-f="yield"]');
      }
      var b = doc.createElement('button');
      b.type = 'button'; b.setAttribute('data-act', 'tab'); b.setAttribute('data-id', t.id); b.setAttribute('role', 'tab');
      b.appendChild(doc.createTextNode(t.name));
      var dot = doc.createElement('span'); dot.className = 'dot'; dot.textContent = '\u00b7'; dot.hidden = true; dot.setAttribute('aria-label', 'new');
      b.appendChild(dot); b._dot = dot;
      if (t.id !== 'work' && t.id !== 'journal') b.hidden = true;
      tabBar.appendChild(b); el.tabs[t.id] = b;
    });
    // stored resources (with a limit) first, then made things and anomalies, which have none
    var unlimited = function (r) { return r.crafted || r.rare || r.tally || E.craftFor(r.id) ? 1 : 0; };
    D.RES.filter(function (r) { return !unlimited(r); }).concat(D.RES.filter(unlimited)).forEach(function (r) {
      var tr = doc.createElement('tr'); tr.hidden = true; tr.setAttribute('data-res', r.id);
      var a = doc.createElement('td'), b = doc.createElement('td'), c = doc.createElement('td'), d = doc.createElement('td');
      a.className = 'r-name rc-' + r.id; a.textContent = r.name; b.className = 'r-amt'; c.className = 'r-cap'; d.className = 'r-rate';
      tr.appendChild(a); tr.appendChild(b); tr.appendChild(c); tr.appendChild(d); body.appendChild(tr);
      el.res[r.id] = { tr: tr, amt: b, cap: c, rate: d };
    });

    doc.addEventListener('click', onClick, false);
    doc.addEventListener('change', function (ev) {
      if (ev.target && ev.target.id === 'pub-mullis' && pubm) pubm.mullis = ev.target.value;
      if (ev.target && ev.target.id === 'pub-oa' && pubm) { pubm.oa = ev.target.checked; pubRender(); }
    }, false);
    var passive = { passive: true, capture: true };
    doc.addEventListener('touchstart', pressDown, passive);
    doc.addEventListener('touchend', pressUp(400), passive);     // the click follows touchend
    doc.addEventListener('touchcancel', pressUp(0), passive);
    doc.addEventListener('mousedown', pressDown, true);
    doc.addEventListener('mouseup', pressUp(60), true);
    doc.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Escape' || ev.keyCode === 27) && modalNow) { closeModal(); refresh(); }
    }, false);
    doc.addEventListener('visibilitychange', function () {
      if (doc.visibilityState === 'hidden') save(); else loop();
    }, false);
    window.addEventListener('pagehide', function () { save(); }, false);

    setDev(devFromUrl() || store.get(DEV_KEY) === '1');
    load();
    save();
    window.setInterval(loop, 200);
  }

  window.LongCure = {
    get state() { return state; },
    setState: function (s) { adopt(s, false); },
    save: save,
    load: load,
    render: refresh,
    step: step,
    colours: function () { return COLOURS; },
    dev: function () { return { on: dev.on, speed: dev.speed }; },
    version: VERSION
  };

  init();
})();
