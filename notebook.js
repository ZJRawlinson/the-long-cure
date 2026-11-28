/* The Long Cure — the notebook. The Ledger tab is your own record of the work, and its medium changes as the centuries do:
   a paper lab book, then a bound laboratory notebook with dated, signed and countersigned pages, then an electronic
   lab notebook. This file is presentation only (no DOM): it names the medium and rewrites journal entries in its voice.
   Entries are chosen by a hash of their text, so the same entry always reads the same way. */
(function (root) {
  'use strict';
  var N = {};
  var MEDIA = {
    scrawl: { tab: 'Lab book', name: 'Lab book', from: 0 },
    bound: { tab: 'Notebook', name: 'Laboratory notebook', from: 3 },
    eln: { tab: 'ELN', name: 'Electronic lab notebook', from: 6 }
  };
  N.MEDIA = MEDIA;
  N.medium = function (era) { return era >= MEDIA.eln.from ? 'eln' : era >= MEDIA.bound.from ? 'bound' : 'scrawl'; };
  N.tabName = function (era) { return MEDIA[N.medium(era)].tab; };
  /* The medium an entry was written in, from its year (eras open in 1895 for the bound book and 2010 for the ELN). */
  N.mediumOfYear = function (y, nowMedium) {
    if (typeof y !== 'number') return nowMedium;
    var m = y >= 2010 ? 'eln' : y >= 1895 ? 'bound' : 'scrawl', order = { scrawl: 0, bound: 1, eln: 2 };
    return order[m] > order[nowMedium] ? nowMedium : m;
  };

  /* What is said when the notebook changes. */
  N.CHANGE = {
    bound: { title: 'A bound notebook', body: 'The loose sheets go into a box. From now on the work goes into a bound book with numbered pages: every entry dated and signed, every page countersigned, nothing torn out.' },
    eln: { title: 'An electronic notebook', body: 'Notebooks 1 to 212 are scanned and the originals sent to the archive. The new one lives on a server. It saves itself, keeps every version, and has fields you are not allowed to leave empty.' }
  };

  /* Required ELN fields, added one by one "by your administrator". */
  N.REQUIRED = ['Project code', 'Cost centre', 'Risk assessment no.', 'Data management plan ID', 'Sample custody chain ref.', 'Ethics approval no.'];
  N.REQUIRED_EVERY = 1500;   // seconds of play between new required fields

  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0; return h; }
  N.hash = hash;
  var MONTHS = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  N.date = function (year, key, medium) {
    var h = hash(String(key)), d = 1 + h % 28, m = (h >>> 5) % 12;
    if (medium === 'eln') return year + '-' + (m < 9 ? '0' : '') + (m + 1) + '-' + (d < 10 ? '0' : '') + d + ' ' + ((h >>> 9) % 10 + 8) + ':' + ((h >>> 13) % 6) + ((h >>> 17) % 10);
    if (medium === 'bound') return d + ' ' + MONTHS[m] + ' ' + year;
    return (m + 1) + '/' + year;
  };

  /* Templates. {name} the subject, {n} patients, {k} entry number, {p} page, {v} version, {s:x} x struck through. */
  var T = {
    scrawl: {
      tech: ['{name}. Noted.', 'Observed: {name}.', '{name}. To be written up in full.'],
      big: ['{name}. A turning point.'],
      trial: ['{name}: tried on {n} patients; improvement seen.', 'Treated {n} patients with {name}; outcome better than before.'],
      fail: ['{name}: tried on {n} patients; no improvement.'],
      approval: ['{name}: now in regular use.'],
      luck: ['An unexpected result. Recorded, to be repeated.'],
      jump: ['One more than the inventory records.'],
      grant: ['Letter received regarding funds.'],
      review: ['A reader asks for one further experiment.'],
      freezer: ['Stores lost to a failure of the cold room.'],
      poster: ['Results read before a meeting.'],
      pub: ['A new book begun.'],
      anomaly: ['A result that does not fit. Recorded.'],
      conf: ['Talked to people. Some of them listened.'], predatory: ['Sent to a journal nobody reads. Accepted.'], perish: ['Written up early, for the list.'], falsified: ['Figure corrected. Trial passed.'], retraction: ['A paper withdrawn. Figures were wrong.'],
      news: ['Heard: {name}.'],
      era: ['{name}']
    },
    bound: {
      tech: ['Exp. {k}. {name}. Method as p. {p}. Result as expected.', '{name}: confirmed in triplicate. See p. {p} for method.', 'Exp. {k}. {name}. Repeated; consistent.'],
      big: ['{name}. Of the first importance. Witnessed.'],
      trial: ['Trial of {name}: {n} patients. Outcome favourable; proceed to next stage.', 'Exp. {k}. {name}, {n} patients. Endpoint met.'],
      fail: ['Trial of {name}: {n} patients. No significant difference. Recorded in full.'],
      approval: ['{name}: adopted into practice. Protocol filed.'],
      luck: ['Unexpected result; repeated twice and confirmed.'],
      jump: ['Inventory: one more than recorded. Cause unknown; recount ordered.'],
      grant: ['Funding application: outcome letter filed overleaf.'],
      review: ['Referee’s report received. One further experiment requested.'],
      freezer: ['Cold-store failure overnight. Losses listed overleaf.'],
      poster: ['Results presented at meeting; well received.'],
      pub: ['Notebook begun. Pages numbered 1–200.'],
      anomaly: ['Anomalous result. Repeated; it stands.'],
      conf: ['Congress: talk given, data shown.'], predatory: ['Submitted to an open-access journal, fee paid.'], perish: ['Short paper submitted for review.'], falsified: ['Exclusion criteria revised after unblinding.'], retraction: ['Retraction notice filed.'],
      news: ['Noted: {name}.'],
      era: ['{name}']
    },
    eln: {
      tech: ['EXP-{y}-{k}: {name}. Protocol v{v} attached. Linked to project LC-{c}.', '{name}: SOP updated (rev {v}). Acknowledge within 5 working days.', 'EXP-{y}-{k}: {name}. n=3, see attached.'],
      big: ['MILESTONE · {name} · PI notified · see attached (summary_final_v{v}.pptx)'],
      trial: ['EXP-{y}-{k}: {name}, n={n}, primary endpoint met. See attached (results_final_v{v}.xlsx)', 'EXP-{y}-{k}: {name}, n={n}. Interim locked; DSMB informed.'],
      fail: ['EXP-{y}-{k}: {name}, n={n}, NS. Do not delete (data retention policy 7.2).'],
      approval: ['{name}: status changed In trial → In practice.'],
      luck: ['Unplanned observation logged. Tagged #serendipity.'],
      jump: ['Asset register auto-reconciled: +1 item. No action required.'],
      grant: ['Grant portal: status updated. Ref GR-{k}.'],
      review: ['R2 comments imported (14 pp.). Task assigned to you.'],
      freezer: ['ALERT · −80 °C unit FRZ-03 temperature excursion · incident report required *'],
      poster: ['Poster PDF uploaded. 3 views.'],
      pub: ['Project created. 0 entries.'],
      anomaly: ['Outlier flagged for review. Do not exclude.'],
      conf: ['ASCO poster and talk. 412 views.'], predatory: ['Manuscript routed to a predatory APC journal. Invoice issued.'], perish: ['Early-release manuscript, publication-count target met.'], falsified: ['Data cleaning log: 2 records excluded (protocol deviation).'], retraction: ['RETRACTION NOTICE \u00b7 figure 3 \u00b7 integrity review'],
      news: ['Shared to feed: {name}'],
      era: ['{name}']
    }
  };
  N.T = T;

  function subject(e) {
    var t = String(e.t || ''), k = e.k;
    if (k === 'news' || k === 'era') { var dot = t.indexOf('. '); return dot > 0 && dot < 90 ? t.slice(0, dot) : t.slice(0, 90); }
    t = t.replace(/^Discovery: /, '');
    var cut = t.search(/ — |: |\. /);
    return cut > 0 ? t.slice(0, cut) : t.replace(/\.$/, '');
  }
  /* entry(e, i, ctx) -> { date, html } ; ctx: { medium, v, code, esc } */
  N.entry = function (e, i, ctx) {
    var md = N.mediumOfYear(e.y, ctx.medium), kind = T[md][e.k] ? e.k : (e.k === 'tech' ? 'tech' : 'news');
    var list = T[md][kind], h = hash(e.t + '|' + (e.y || '')), tpl = list[h % list.length];
    var name = subject(e), n = (String(e.t).match(/(\d[\d,]*) patients/) || [])[1] || '?';
    var esc = ctx.esc, k = md === 'eln' ? String(10000 + i).slice(-4) : (i + 1) + ((h >>> 3) % 4 === 0 ? 'b' : '');
    var out = esc(tpl).replace(/\{s:([^}]*)\}/g, function (m, x) { return '<s>' + x + '</s>'; })
      .replace('{name}', esc(name)).replace('{n}', esc(n))
      .replace('{k}', k).replace('{p}', String(Math.floor(i / 3) + 1)).replace(/\{v\}/g, String(ctx.v)).replace('{y}', String(e.y || ''))
      .replace('{c}', esc(ctx.code || '0001'));
    return { date: N.date(e.y || '', e.t, md), html: out, k: e.k, md: md };
  };
  N.KINDS = { tech: 1, big: 1, trial: 1, fail: 1, approval: 1, luck: 1, jump: 1, grant: 1, review: 1, freezer: 1, poster: 1, pub: 1, anomaly: 1, conf: 1, predatory: 1, perish: 1, falsified: 1, retraction: 1 };

  root.Notebook = N;
  if (typeof module === 'object' && module.exports) module.exports = N;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
