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
    slotsAfterWin: 3,         // …and once the game has been won at least once
    publishEra: 2,            // first era in which a run can be written up and published
    titles: [ { pubs: 3, title: 'Dr' }, { pubs: 8, title: 'Professor' } ],
    franklinCredit: 0.7,      // Rosalind Franklin: share of citations you are credited with
    imagingBoost: 3,          // Rosalind Franklin: bonus part of imaging and structure effects ×3
    tuPerEra: 0.15,           // Tu Youyou: bonus part of era 0–1 effects grows by this much per era reached
    curieHalfLife: 3 * 3600,  // Marie Curie: offline bonus decays with this half-life (seconds)
    jumpEvery: [600, 1200],   // Barbara McClintock: seconds between jumping-gene events
    flemingP: 0.03,           // Alexander Fleming: chance of serendipity per action…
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
      text: 'Every 10 to 20 minutes of play, one of your newest kind of institution is copied for free.',
      bio: 'Found genes that move about the chromosome in maize at Cold Spring Harbor in the late 1940s. Few believed it for thirty years. Nobel Prize, 1983.' },
    { id: 'fleming', name: 'Alexander Fleming', life: '1881–1955', cost: 25, perk: 'fleming',
      short: 'A messy lab: any action has a small chance of a serendipitous breakthrough.',
      text: 'Each action has a 3% chance (at most once a minute) of two minutes\u2019 worth of knowledge, and sometimes of bringing a rumour into the open.',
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
    posterTechs: [5, 10, 20, 35, 50, 70, 90, 110, 130],
    posterTher: [1, 3, 6, 10, 15, 22, 30, 40, 50]
  };

  if (typeof module === 'object' && module.exports) module.exports = D.COLLABS;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
