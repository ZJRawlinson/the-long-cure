/* The Long Cure — legacy: collaborators recruited with Citations between runs, and the small recurring events of lab life.
   Mechanics live in engine.js; this file is data and text only.

   A collaborator's `fx` uses the same effect vocabulary as technologies (see tech.js). Special perks are named by `perk`
   and implemented in engine.js. `rival` lists collaborators who will not share a lab with this one when taken together;
   `grudge` describes what happens when only one of a rival pair works alongside them. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};

  D.LEGACY = {
    slots: 2,                 // collaborator slots in every run…
    slotsAfterWin: 3,         // …once the game has been won, or after the third publication
    slotsAfterPubs: 3,
    citeMult: 2,              // every publication's citations are doubled
    publishEra: 2,            // first era in which a run can be written up and published
    titles: [ { pubs: 3, title: 'Dr' }, { pubs: 8, title: 'Professor' } ],
    franklinCredit: 0.7,      // Rosalind Franklin: share of citations you are credited with
    imagingBoost: 3,          // Rosalind Franklin: bonus part of imaging and structure effects ×3
    tuPerEra: 0.15,           // Tu Youyou: bonus part of era 0–1 effects grows by this much per era reached
    curieHalfLife: 3 * 3600,  // Marie Curie: offline bonus decays with this half-life (seconds)
    jumpEvery: [300, 600],     // Barbara McClintock: seconds between jumping-gene events
    flemingP: 0.05,           // Alexander Fleming: chance of serendipity per action…
    flemingCool: 60,          // …at most once per this many seconds of play
    flemingKnow: 120,         // …worth this many seconds of knowledge production
    mullisTax: 0.95,           // Kary Mullis: knowledge and income
    pairBoost: 1.5            // Watson and Crick together: both their jobs, again
  };

  /* Techs that count as imaging or structure work (Rosalind Franklin). */
  D.IMAGING = ['compound_microscope', 'micrographia', 'leeuwenhoek', 'achromat', 'microtome', 'xrays', 'electron', 'double_helix', 'ct', 'alphafold'];

  /* Resources Kary Mullis can amplify: materials, not money, knowledge or people. */
  D.MULLIS_RES = ['notes', 'fuel', 'glass', 'specimens', 'paper', 'brass', 'cases', 'coal', 'tar', 'dyes', 'reagents', 'power', 'ore',
    'cells', 'mice', 'data', 'isotopes', 'compounds', 'celllines', 'enzymes', 'compute', 'seq'];

  D.COLLABS = [
    { id: 'curie', name: 'Marie Curie', life: '1867–1934', cost: 40, perk: 'curie',
      short: 'Your radioactive sources keep paying out while you are away.',
      text: 'Time away counts for more: a bonus that decays with a half-life of three hours, as a source does.',
      bio: 'Discovered polonium and radium with Pierre Curie in 1898. Nobel Prizes in physics (1903) and chemistry (1911).' },
    { id: 'franklin', name: 'Rosalind Franklin', life: '1920–1958', cost: 90, perk: 'franklin', rival: ['watson', 'crick'],
      short: 'Imaging and structure discoveries are much stronger. You get less of the credit.',
      text: 'The bonus from every microscope, X-ray and structure discovery is tripled. You are credited with 70% of the citations a publication earns.',
      grudge: 'With only one of Watson or Crick in the lab she keeps her photographs to herself: their perk is halved, and her name goes on the paper, so your credit is not reduced.',
      bio: 'Her X-ray photographs of DNA, taken at King\u2019s College London in 1952, showed a helix. She died at 37, four years before the Nobel Prize for the structure.' },
    { id: 'mcclintock', name: 'Barbara McClintock', life: '1902–1992', cost: 60, perk: 'mcclintock',
      short: 'Now and then a jumping gene duplicates one of your institutions.',
      text: 'Every 5 to 10 minutes of play, one of your newest kind of institution is copied for free.',
      bio: 'Found genes that move about the chromosome in maize at Cold Spring Harbor in the late 1940s. Few believed it for thirty years. Nobel Prize, 1983.' },
    { id: 'fleming', name: 'Alexander Fleming', life: '1881–1955', cost: 25, perk: 'fleming',
      short: 'A messy lab: any action has a small chance of a serendipitous breakthrough.',
      text: 'Each action has a 5% chance (at most once a minute) of two minutes\u2019 worth of knowledge, and sometimes of bringing a rumour into the open.',
      bio: 'In September 1928 he came back from holiday to find a mould on a culture plate had killed the bacteria around it.' },
    { id: 'mendel', name: 'Gregor Mendel', life: '1822–1884', cost: 20, perk: 'mendel',
      short: 'You start each run with your best ratios already known.',
      text: 'Every Humours-era discovery your best run made, except the learned society, is in your notebook from the first day.',
      bio: 'Crossed tens of thousands of pea plants in the monastery garden at Br\u00fcnn and found ratios of 3 to 1. The paper was ignored for 34 years.' },
    { id: 'tu', name: 'Tu Youyou', life: 'b. 1930', cost: 60, perk: 'tu',
      short: 'Old remedies scale into the late game.',
      text: 'The bonus from every Humours and Animalcules discovery grows by 15% for each era you reach.',
      bio: 'Found artemisinin in 1972 after reading a fourth-century recipe: sweet wormwood steeped in cold water. Nobel Prize, 2015.' },
    { id: 'mullis', name: 'Kary Mullis', life: '1944–2019', cost: 100, perk: 'mullis', pick: true,
      short: 'One material of your choice is amplified exponentially, at a cost to knowledge and income.',
      text: 'Your chosen material is produced ×2, doubling again every second era (×16 at the Frontier). The thermocyclers take the bench space and the budget: knowledge and income are 5% lower.',
      bio: 'Thought of the polymerase chain reaction on a night drive in California in 1983. Nobel Prize, 1993.' },
    { id: 'watson', name: 'James Watson', life: '1928–2025', cost: 45, perk: 'watson', rival: ['franklin'],
      fx: [['j', 'molbio', 1.6], ['j', 'genomicist', 1.3]],
      short: 'Molecular biologists ×1.6, genomicists ×1.3.',
      text: 'Taken with Crick, the double helix costs no knowledge, both their bonuses grow by half, and Franklin will not join you.',
      bio: 'Proposed the double helix with Crick in Cambridge in 1953, partly from Franklin\u2019s data, shown to him without her knowledge.' },
    { id: 'crick', name: 'Francis Crick', life: '1916–2004', cost: 45, perk: 'crick', rival: ['franklin'],
      fx: [['j', 'bioinformatician', 2], ['j', 'philosopher', 1.5], ['j', 'professor', 1.3], ['r', 'data', 1.3]],
      short: 'Bioinformaticians ×2, natural philosophers ×1.5, professors ×1.3, data ×1.3.',
      text: 'Taken with Watson, the double helix costs no knowledge, both their bonuses grow by half, and Franklin will not join you.',
      bio: 'Proposed the double helix with Watson in 1953, then the central dogma (1958) and, with Brenner, the triplet code (1961).' }
  ];

  /* Small events. Text is chosen by a seeded draw, so a replay of the same save says the same thing. */
  D.LAB = {
    serendipity: [
      'A plate left uncovered over the weekend has grown something interesting.',
      'Somebody mislabelled a bottle. The result is better than the one you were after.',
      'A spill on the bench dries into a pattern nobody has described.',
      'The control did something the experiment did not. You write it down.',
      'An assistant forgot a step. It turns out the step was the problem.'
    ],
    jumping: [
      'A gene jumps. Without anyone deciding to, you find you have another {b}.',
      'Something copies itself where it should not. There are now {n} of {b}.',
      'Transposition: a second {b} appears where the first one was.'
    ],
    grantFunded: [
      'Funded. The money arrives in a rush and must be spent before the year end.',
      'Funded, at 80% of the budget asked for. As usual.',
      'Funded. The panel describes the proposal as ‘ambitious but feasible’.'
    ],
    grantRejected: [
      'Not funded. Scored in the top third. Resubmit next round.',
      'Not funded. One referee did not appear to have read past the abstract.',
      'Not funded. ‘Excellent, but not a priority for this call.’'
    ],
    review: [
      'Reviewer 2 is broadly supportive, but would like to see one more experiment.',
      'Reviewer 2 asks whether the authors have considered a larger sample.',
      'Reviewer 2 requests an additional control, and a citation of their own earlier paper.',
      'Reviewer 2 notes that the conclusions are not fully supported by the data.'
    ],
    reviewAgain: [
      'Reviewer 2 has further comments.',
      'Reviewer 2 thanks the authors for their response, and asks for one more experiment.',
      'Reviewer 2 is not satisfied.'
    ],
    reviewDone: [
      'Accepted. Reviewer 2 has no further comments.',
      'Accepted, with minor revisions to the figure legends.'
    ],
    reviewRebut: [
      'You send a rebuttal. The editor sides with Reviewer 2 and the paper goes elsewhere.',
      'You decline. The paper waits in a drawer.'
    ],
    freezer: 'The −80 freezer failed overnight. By morning it was at −12 and a share of the frozen stock was lost.',
    freezerSaved: 'The freezer alarm went off at 3 a.m. Somebody came in and moved everything to the backup.',
    /* Where milestones are presented, by era. Before the 1970s results were read as papers; after, a poster. */
    venues: ['a public anatomy at Padua', 'a meeting of the Royal Society', 'a meeting of the Académie de Médecine',
      'the annual meeting of the American Association for Cancer Research', 'a meeting of the American Association for Cancer Research',
      'the annual meeting of ASCO', 'the ESMO congress', 'a virtual congress, from your kitchen'],
    integrityCost: { predatory: 6, perish: 4, fudge: 15 },   // what accepting each costs in research integrity (shown on the notice)
    confOffer: ['The annual meeting is in a city with a good hotel. A session is open for a talk, if you can get there.', 'An invitation to speak at the congress: a hall of two thousand people, and a poster that nobody looks at.', 'A virtual congress has opened its sessions to anyone with a login. Attendance is free; the talk is not.'],
    confTalk: ['A lunchtime talk on the trial data draws a crowd, and two oncologists ask to share patients.', 'Your slide on the failed stage is the most discussed of the session.', 'Over coffee a company offers to fund the next stage, provided it is called a success.'],
    predatoryOffer: ['An email from a journal you have never heard of: \u2018Fast peer review. Publication in 48 hours. Article processing fee.\u2019', 'A journal with a name very like a famous one asks for your next paper, and a fee to publish it.'],
    predatory: ['The journal accepted the paper within a day, with no referees named. Its impact factor is its own invention.', 'The paper is out. Nobody has read it, but it is indexed in a database you did not know existed.'],
    perishOffer: ['Your head of department writes: the faculty review is in six weeks, and you have too few papers. Could you write up what you have?', 'The grant panel counts papers, not results. A short paper on the interim data would help.'],
    perish: ['A paper goes out before the data are ready, to meet a deadline.', 'The short paper is published: thin, but on the list.'],
    fudge: ['The trial showed no benefit. One figure is clearly a transcription error. Correcting it would make the result significant, and nobody would notice.', 'The control arm is a little worse than expected. Excluding two patients for \u2018protocol deviation\u2019 would fix that.'],
    fudgeDone: ['The figure was corrected. It now fits the hypothesis, and the trial passes.', 'Two patients were excluded for protocol deviation. The stage passes.'],
    posterTechs: [5, 10, 20, 35, 50, 70, 90, 110, 130],
    posterTher: [1, 3, 6, 10, 15, 22, 30, 40, 50]
  };

  /* Anomalies: a rare resource from the Targets era on. Results that do not fit: exceptional responders, spontaneous
     regressions, effects far outside the beam. They arrive slowly whatever you do, a little faster with the facilities that
     read tumours closely, and are spent on one-off insights for the run. Unspent ones are worth citations when you publish. */
  D.ANOMALY = {
    era: 5,                   // first era in which they arrive
    every: 1200,              // seconds per anomaly, at base
    boost: { singlecell: 0.01, seqcore: 0.005, massspec: 0.01 },   // per building: rate +1% / +0.5% / +1%
    boostCap: 1.5,            // facilities can raise the rate by half at most
    techBoost: { spatial: 1.1, atlas: 1.15, sc_proteomics: 1.15 },
    cites: 1,                 // citations per unspent anomaly at publication (before the publication multiplier)
    lines: [
      'An exceptional responder: in a trial that failed, one patient\u2019s cancer disappears.',
      'A tumour that should have grown has not, and nobody can say why.',
      'A metastasis far outside the radiotherapy beam shrinks along with the target.',
      'Two patients with the same mutation respond in opposite ways to the same drug.',
      'A cell line behaves in the dish exactly as the patient\u2019s tumour did not.',
      'A biopsy holds two cancers, unrelated, side by side.',
      'A tumour regresses after a high fever, as Coley\u2019s patients sometimes did.'
    ],
    first: 'The first anomaly: a result that does not fit. Exceptional responders, spontaneous regressions and effects outside the beam are real and rare. Everson and Cole gathered 176 spontaneous regressions from the literature of 1900 to 1965; in 2012 sequencing one exceptional responder\u2019s bladder cancer found a TSC1 mutation that explained her response to everolimus.'
  };
  D.INSIGHTS = [
    { id: 'responders', name: 'Exceptional responders', cost: 5, fx: [['p1', 0.15]], text: 'Learn from the patients who responded when no one else did. Phase I success +15%.' },
    { id: 'outliers', name: 'Outlier analysis', cost: 6, fx: [['r', 'data', 1.5]], text: 'Stop discarding the points that do not fit. Data \u00d71.5.' },
    { id: 'abscopal', name: 'The abscopal effect', cost: 8, fx: [['r', 'knowledge', 1.25]], text: 'Named by R. H. Mole in 1953: treat one tumour, and another responds. Knowledge \u00d71.25.' },
    { id: 'regression', name: 'Spontaneous regression', cost: 10, fx: [['nmult', 0.8]], text: 'If some tumours retreat by themselves, smaller trials can tell the difference. Trials need 20% fewer patients.' },
    { id: 'paradigm', name: 'A paradigm shift', cost: 15, fx: [['slot', 1]], text: 'Enough anomalies and the old theory gives way. +1 concurrent trial.' },
    { id: 'popper', name: 'Falsification', cost: 8, text: 'Karl Popper, 1934: a refutation teaches more than a confirmation. Failed trial stages give twice the knowledge.' },
    { id: 'lakatos', name: 'Research programmes', cost: 12, text: 'Imre Lakatos, 1970: keep the hard core, adjust the belt. Each failed stage makes that therapy\u2019s next trial 10% smaller, down to half.' },
    { id: 'notebook', name: 'Write it up', cost: 1, repeat: true, text: 'One anomaly, written up: ten minutes\u2019 worth of knowledge at once.' }
  ];

  /* Honours: earned once, kept for good, each worth a few citations. Hidden ones show as ??? until earned.
     test(s, E, ctx): ctx.pub is true while a run is being published (s is the run that is ending). */
  D.HONOURS = [
    { id: 'practice', name: 'In practice', text: 'Put a first therapy into practice.', test: function (s, E) { return E.approvedCount(s) >= 1; } },
    { id: 'count', name: 'The Bills of Mortality', text: 'Begin to count the dead.', test: function (s) { return !!s.tech.bills; } },
    { id: 'cell', name: 'Omnis cellula e cellula', text: 'Learn that every cell comes from a cell.', test: function (s) { return !!s.tech.virchow; } },
    { id: 'rays', name: 'Through the flesh', text: 'Discover X-rays.', test: function (s) { return !!s.tech.xrays; } },
    { id: 'helix', name: 'A structure for DNA', text: 'Discover the double helix.', test: function (s) { return !!s.tech.double_helix; } },
    { id: 'genome', name: 'Every letter', text: 'Read the human genome.', test: function (s) { return !!s.tech.hgp; } },
    { id: 'evidence', name: 'Evidence-based', text: 'Adopt ten therapies proven in landmark trials.', test: function (s, E) {
      var n = 0; for (var id in s.ther) { var h = E.therapy(id); if (s.ther[id].st === 2 && h && h.trial) n++; } return n >= 10; } },
    { id: 'fifty', name: 'Fifty in practice', text: 'Have fifty therapies in practice at once.', test: function (s, E) { return E.approvedCount(s) >= 50; } },
    { id: 'ninety', name: 'Nine in ten', text: 'Avert nine in ten cancer deaths.', test: function (s, E) { return E.survival(s).overall >= 0.9; } },
    { id: 'ward', name: 'The last ward', text: 'Win the game.', test: function (s) { return !!s.won; } },
    { id: 'print', name: 'In print', text: 'Publish a run.', test: function (s) { return s.legacy.pubs >= 1; } },
    { id: 'prolific', name: 'Prolific', text: 'Publish five runs.', test: function (s) { return s.legacy.pubs >= 5; } },
    { id: 'college', name: 'The invisible college', text: 'Recruit every collaborator.', test: function (s) {
      for (var i = 0; i < D.COLLABS.length; i++) if (!s.legacy.rec[D.COLLABS[i].id]) return false; return true; } },
    // hidden
    { id: 'fabrica', hidden: true, name: 'De humani corporis fabrica', text: 'Make exactly 1,543 observations by hand in one run.', test: function (s) { return s.clicks === 1543; } },
    { id: 'prepared', hidden: true, name: 'The prepared mind', text: 'Make every discovery that can only come by chance, in one run. (\u2018Chance favours only the prepared mind\u2019: Pasteur, 1854.)', test: function (s, E) {
      return D.TECHS.every(function (t) { return !t.auto || s.tech[t.id]; }); } },
    { id: 'photo51', hidden: true, name: 'Photograph 51', text: 'Publish with Rosalind Franklin and only one of Watson and Crick.', test: function (s, E, c) { return !!(c && c.pub && E.grudge(s)); } },
    { id: 'pair', hidden: true, name: 'A structure for deoxyribose nucleic acid', text: 'Publish with Watson and Crick together.', test: function (s, E, c) { return !!(c && c.pub && E.pair(s)); } },
    { id: 'revisions', hidden: true, name: 'Minor revisions', text: 'Satisfy Reviewer 2 after four rounds.', test: function (s) { return (s.lab.maxRound || 0) >= 4; } },
    { id: 'freezer', hidden: true, name: 'Lessons in refrigeration', text: 'Lose stock to three freezer failures in one run.', test: function (s) { return (s.lab.freezes || 0) >= 3; } },
    { id: 'alone', hidden: true, name: 'Single author', text: 'Win with no collaborators.', test: function (s, E) { return !!s.won && E.team(s).length === 0; } },
    { id: 'kuhn', name: 'The Structure of Scientific Revolutions', text: 'Bring about a paradigm shift with anomalies. (Thomas Kuhn, 1962: anomalies pile up until normal science gives way.)', test: function (s) { return !!(s.insight && s.insight.paradigm); } },
    // the philosophy of science
    { id: 'bacon', name: 'Novum Organum', text: 'Make 1,000 observations by hand in one run. (Francis Bacon, 1620: knowledge built up from observation.)', test: function (s) { return s.clicks >= 1000; } },
    { id: 'bernard', name: 'Introduction to the Study of Experimental Medicine', text: 'Run three trials at once. (Claude Bernard, 1865: medicine made experimental.)', test: function (s) { return (s.lab.maxRunning || 0) >= 3; } },
    { id: 'fleck', name: 'Genesis and Development of a Scientific Fact', text: 'See the prevailing theory of cancer change three times. (Ludwik Fleck, 1935: facts are made by thought collectives.)', test: function (s) {
      return D.TECHS.filter(function (t) { return t.theory && s.tech[t.id]; }).length >= 3; } },
    { id: 'popper', name: 'Conjectures and Refutations', text: 'See ten trial stages fail in one run. (Karl Popper, 1963: a theory is scientific if it can be refuted.)', test: function (s) { return (s.lab.fails || 0) >= 10; } },
    { id: 'hill', name: 'Association or Causation?', text: 'Identify every known cause of cancer. (Austin Bradford Hill, 1965: nine viewpoints for judging cause.)', test: function (s) {
      return D.TECHS.every(function (t) { return !t.cause || s.tech[t.id]; }); } },
    { id: 'matthew', name: 'The Matthew Effect', text: 'Earn 1,000 citations from a single publication. (Robert Merton, 1968: to those who have, more is given.)', test: function (s, E, c) { return !!(c && c.pub && E.citations(s).total >= 1000); } },
    { id: 'lakatos', name: 'A Progressive Research Programme', text: 'Bring a therapy into practice after it has failed three times. (Imre Lakatos, 1970: a programme survives refutation by growing.)', test: function (s) {
      for (var id in s.ther) if (s.ther[id].st === 2 && (s.ther[id].fails || 0) >= 3) return true; return false; } },
    { id: 'feyerabend', hidden: true, name: 'Against Method', text: 'Publish a run with a therapy in practice without ever choosing a trial larger than Small. (Paul Feyerabend, 1975: anything goes.)', test: function (s, E, c) {
      return !!(c && c.pub && !s.lab.bigTrial && E.approvedCount(s) >= 1); } },
    { id: 'sagan', name: 'Extraordinary Evidence', text: 'Put a speculative therapy into practice using only Large trials. (Carl Sagan, Cosmos, 1980: extraordinary claims require extraordinary evidence.)', test: function (s, E) {
      for (var id in s.ther) { var h = E.therapy(id); if (h && h.spec && s.ther[id].st === 2 && s.ther[id].allLarge === true) return true; } return false; } },
    { id: 'candle', hidden: true, name: 'A Candle in the Dark', text: 'Keep the candle lit: play between midnight and five in the morning. (Carl Sagan, The Demon-Haunted World: Science as a Candle in the Dark, 1995.)', test: function (s) { return !!s.seen.candle; } },
    { id: 'ioannidis', hidden: true, name: 'Why Most Published Research Findings Are False', text: 'See five trial stages fail in a row. (John Ioannidis, 2005.)', test: function (s) { return (s.lab.failMax || 0) >= 5; } }
  ];
  D.HONOUR_CITES = 10;

  /* Endowments: permanent upgrades bought with banked citations, kept from run to run. */
  D.ENDOW = [
    { id: 'chair', name: 'Endowed chair', text: 'Knowledge +8% per level.', max: 10, base: 30, grow: 1.45 },
    { id: 'fellowship', name: 'Travelling fellowship', text: 'Trials need 5% fewer patients per level.', max: 5, base: 40, grow: 1.6 },
    { id: 'almshouse', name: 'Almshouses', text: 'Workers arrive 15% faster per level.', max: 5, base: 25, grow: 1.5 },
    { id: 'bequest', name: 'Bequest', text: 'Time away: four more hours credited per level.', max: 6, base: 20, grow: 1.5 }
  ];

  if (typeof module === 'object' && module.exports) module.exports = D.COLLABS;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
