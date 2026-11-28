/* The Long Cure — core content v2: eras, resources, staff jobs, buildings, crafted resources, tumour groups, trial design.
   Dates and people are real history up to era 6; era 7 is explicitly speculative.
   Numbers are nominal; tools/tune.js writes per-era scales to game/balance.js. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var S = [1, 10, 100, 1e3, 1e4, 1e5, 1.6e7, 9e8];   // nominal knowledge scale of each era (eras 6–7 re-based Nov 2026 so their tuning factors sit near 1)
  D.S = S;

  D.ERAS = [
    { name: 'Humours', span: '1543 – 1660', intro: "Padua, 1543. Cancer is held to be an excess of black bile, as Galen taught fourteen centuries ago. You have a knife, a candle, and a notebook." },
    { name: 'Animalcules', span: '1660 – 1800', intro: "Natural philosophers now meet, argue and print. Glass shows a world too small to see. Cancer is still a mystery, but it is beginning to be counted." },
    { name: 'The Cell', span: '1800 – 1895', intro: "The hospital and the microscope converge. Coal becomes gas, tar becomes dye, and disease acquires a seat: first in organs, then in tissues, soon in cells." },
    { name: 'Rays', span: '1895 – 1945', intro: "An invisible light passes through flesh and fogs a photographic plate. Within a year it is being aimed at tumours." },
    { name: 'Molecules', span: '1945 – 1982', intro: "A war gas shrinks a lymphoma. Poisons become medicines, and the gene acquires a structure." },
    { name: 'Targets', span: '1982 – 2010', intro: "The cancer gene turns out to be one of our own, altered by a single letter. If the fault can be named, perhaps it can be aimed at." },
    { name: 'Immunity', span: '2010 – 2025', intro: "The immune system could see tumours all along; it was being held back. Release the brakes, engineer the cells, read every genome." },
    { name: 'The Frontier', span: 'beyond the present', intro: "From here the game leaves the historical record. What follows is extrapolated from therapies that exist in early trials today. It is a hope, not a forecast." }
  ];

  /* Resources. cap = base storage (null = no limit; crafted goods are never capped). hue = colour in the interface. */
  D.RES = [
    // era 0
    { id: 'notes', name: 'Observations', era: 0, cap: 60, hue: 35 },
    { id: 'coin', name: 'Coin', era: 0, cap: 120, hue: 48 },
    { id: 'knowledge', name: 'Knowledge', era: 0, cap: 40, hue: 215 },
    { id: 'patients', name: 'Patients', era: 0, cap: 10, hue: 340 },
    { id: 'cured', name: 'Cured', era: 0, cap: null, hue: 140, tally: true },   // patients seen by doctors and saved; the share grows with every treatment in practice
    { id: 'fuel', name: 'Charcoal', era: 0, cap: 60, hue: 22 },
    { id: 'glass', name: 'Glass', era: 0, cap: 30, hue: 175 },
    { id: 'specimens', name: 'Specimens', era: 0, cap: 8, hue: 355 },
    { id: 'paper', name: 'Paper', era: 0, cap: 50, hue: 62 },
    { id: 'lenses', name: 'Lenses', era: 0, cap: null, hue: 192, crafted: true },
    { id: 'treatises', name: 'Treatises', era: 0, cap: null, hue: 268, crafted: true },
    // era 1
    { id: 'brass', name: 'Brass', era: 1, cap: 40, hue: 40 },
    { id: 'cases', name: 'Case records', era: 1, cap: 60, hue: 310 },
    { id: 'microscopes', name: 'Microscopes', era: 1, cap: null, hue: 200, crafted: true },
    { id: 'journals', name: 'Journals', era: 1, cap: null, hue: 285, crafted: true },
    // era 2
    { id: 'coal', name: 'Coal', era: 2, cap: 150, hue: 28 },
    { id: 'tar', name: 'Coal tar', era: 2, cap: 60, hue: 15 },
    { id: 'dyes', name: 'Dyes', era: 2, cap: 40, hue: 295 },
    { id: 'reagents', name: 'Reagents', era: 2, cap: 60, hue: 140 },
    { id: 'power', name: 'Electricity', era: 2, cap: 50, hue: 55 },
    { id: 'sections', name: 'Stained sections', era: 2, cap: null, hue: 325, crafted: true },
    { id: 'tubes', name: 'X-ray tubes', era: 2, cap: null, hue: 250, crafted: true },
    // era 3
    { id: 'ore', name: 'Pitchblende', era: 3, cap: 300, hue: 95 },
    { id: 'cells', name: 'Cell cultures', era: 3, cap: 40, hue: 165 },
    { id: 'mice', name: 'Mice', era: 3, cap: 30, hue: 0 },
    { id: 'data', name: 'Data', era: 3, cap: 300, hue: 230 },
    { id: 'radium', name: 'Radium (mg)', era: 3, cap: null, hue: 110, crafted: true },
    // era 4
    { id: 'isotopes', name: 'Isotopes', era: 4, cap: 30, hue: 80 },
    { id: 'compounds', name: 'Compounds', era: 4, cap: 60, hue: 150 },
    { id: 'celllines', name: 'Cell lines', era: 4, cap: 60, hue: 185 },
    { id: 'enzymes', name: 'Enzymes', era: 4, cap: 60, hue: 125 },
    { id: 'compute', name: 'Compute', era: 4, cap: 500, hue: 240 },
    { id: 'antibodies', name: 'Antibodies', era: 4, cap: null, hue: 205, crafted: true },
    // era 5
    { id: 'seq', name: 'Sequence (Gb)', era: 5, cap: 100, hue: 260 },
    { id: 'anomalies', name: 'Anomalies', era: 5, cap: null, hue: 50, rare: true },   // results that do not fit; trickle in slowly (collab.js D.ANOMALY)
    { id: 'biologics', name: 'Biologics', era: 5, cap: null, hue: 180, crafted: true },
    // era 6
    { id: 'vectors', name: 'Viral vectors', era: 6, cap: null, hue: 345, crafted: true },
    { id: 'mrna', name: 'mRNA', era: 6, cap: null, hue: 300, crafted: true },
    { id: 'doses', name: 'Cell-therapy doses', era: 6, cap: null, hue: 10, crafted: true },
    // era 7
    { id: 'designs', name: 'Designed proteins', era: 7, cap: null, hue: 275, crafted: true }
  ];

  // Tumour groups; w = share of the overall burden (game abstraction, sums to 100).
  D.TYPES = [
    { id: 'breast', name: 'Breast', w: 15 }, { id: 'prostate', name: 'Prostate', w: 13 }, { id: 'lung', name: 'Lung', w: 13 },
    { id: 'bowel', name: 'Bowel', w: 10 }, { id: 'blood', name: 'Blood & lymph', w: 9 }, { id: 'gyn', name: 'Womb, cervix & ovary', w: 8 },
    { id: 'uppergi', name: 'Stomach & gullet', w: 7 }, { id: 'skin', name: 'Skin', w: 6 }, { id: 'hpb', name: 'Pancreas & liver', w: 6 },
    { id: 'brain', name: 'Brain', w: 2 }, { id: 'child', name: 'Childhood cancers', w: 1 }, { id: 'other', name: 'Other sites', w: 10 }
  ];

  /* Real-world help: NHS symptom pages for each tumour group (shown from the Ledger once groups are distinguished). */
  var NHS = 'https://www.nhs.uk/conditions/';
  D.NHS = {
    breast: [['Breast cancer in women', 'breast-cancer-in-women/'], ['Breast cancer in men', 'breast-cancer-in-men/']],
    prostate: [['Prostate cancer: symptoms', 'prostate-cancer/symptoms/']],
    lung: [['Lung cancer: symptoms', 'lung-cancer/symptoms/']],
    bowel: [['Bowel cancer: symptoms', 'bowel-cancer/symptoms/']],
    blood: [['Acute lymphoblastic leukaemia', 'acute-lymphoblastic-leukaemia/symptoms/'], ['Acute myeloid leukaemia', 'acute-myeloid-leukaemia/symptoms/'],
      ['Chronic lymphocytic leukaemia', 'chronic-lymphocytic-leukaemia/symptoms/'], ['Chronic myeloid leukaemia', 'chronic-myeloid-leukaemia/symptoms/'],
      ['Hodgkin lymphoma', 'hodgkin-lymphoma/symptoms/'], ['Non-Hodgkin lymphoma', 'non-hodgkin-lymphoma/symptoms/'], ['Myeloma', 'myeloma/symptoms/']],
    gyn: [['Womb (uterus) cancer', 'womb-cancer/'], ['Cervical cancer: symptoms', 'cervical-cancer/symptoms/'], ['Ovarian cancer: symptoms', 'ovarian-cancer/symptoms/']],
    uppergi: [['Stomach cancer: symptoms', 'stomach-cancer/symptoms/'], ['Oesophageal cancer: symptoms', 'oesophageal-cancer/symptoms/']],
    skin: [['Melanoma skin cancer: symptoms', 'melanoma-skin-cancer/symptoms/'], ['Non-melanoma skin cancer', 'non-melanoma-skin-cancer/']],
    hpb: [['Pancreatic cancer: symptoms', 'pancreatic-cancer/symptoms/'], ['Liver cancer', 'liver-cancer/']],
    brain: [['Brain tumours', 'brain-tumours/']],
    child: [['Signs and symptoms of cancer', 'cancer/symptoms/'], ['Acute lymphoblastic leukaemia (the commonest childhood cancer)', 'acute-lymphoblastic-leukaemia/symptoms/']],
    other: [['Signs and symptoms of cancer', 'cancer/symptoms/'], ['Cancer: all types, A to Z', 'cancer/']]
  };
  for (var nk in D.NHS) D.NHS[nk] = D.NHS[nk].map(function (x) { return { name: x[0], url: NHS + x[1] }; });
  D.DONATE = { name: 'Cancer Research UK', url: 'https://www.cancerresearchuk.org/get-involved/donate' };

  /* The hallmarks of cancer (Hanahan and Weinberg, Cell, 2000; updated 2011). Each has its own section in the Ledger:
     understood once a discovery tagged to it is made, treated once a tagged therapy is in practice. */
  D.HALLMARKS = [
    { id: 'signalling', name: 'Sustaining proliferative signalling', text: 'Cancer cells switch on growth signals that they should only receive when told to divide.', tech: ['ras', 'src', 'egfr', 'kras', 'imatinib'], ther: ['glivec', 'egfrtki', 'g12c', 'osimertinib'] },
    { id: 'suppressors', name: 'Evading growth suppressors', text: 'They ignore the brakes: the genes that stop a cell dividing when it should not.', tech: ['rb', 'p53', 'two_hit'], ther: ['cdk'] },
    { id: 'death', name: 'Resisting cell death', text: 'Apoptosis, the cell\u2019s own suicide programme, is switched off or bypassed.', tech: ['btk', 'imatinib'], ther: ['btki', 'glivec'] },
    { id: 'immortality', name: 'Enabling replicative immortality', text: 'Normal cells stop after a fixed number of divisions. Cancer cells do not.', tech: ['hela', 'tissue_culture'], ther: [] },
    { id: 'angiogenesis', name: 'Inducing angiogenesis', text: 'A tumour that cannot grow new blood vessels stops at a few millimetres.', tech: ['angiogenesis'], ther: ['bev'] },
    { id: 'invasion', name: 'Activating invasion and metastasis', text: 'Cells leave the first tumour and settle in distant organs, where the soil suits them.', tech: ['seed_soil'], ther: [] },
    { id: 'instability', name: 'Genome instability and mutation', text: 'Errors in DNA accumulate, and the cell with the right errors wins.', tech: ['muller_x', 'boveri', 'signatures'], ther: ['tmz'] },
    { id: 'inflammation', name: 'Tumour-promoting inflammation', text: 'The immune response meant to fight a tumour can, chronically, feed it.', tech: ['hpylori', 'coal_tar'], ther: [] },
    { id: 'energetics', name: 'Reprogramming energy metabolism', text: 'Tumours burn glucose for growth even with oxygen to spare: the Warburg effect.', tech: ['warburg', 'metabolomics'], ther: ['idhi'] },
    { id: 'immunity', name: 'Avoiding immune destruction', text: 'The immune system sees the tumour, and the tumour switches the immune system off.', tech: ['checkpoint', 'pd1', 'car_t', 'til'], ther: ['antipd1', 'ctla4', 'cart19', 'tils', 'bite'] }
  ];

  /* Knowledge cost of a technology = w * ERA_SCALE[era]; other resources in t.x. tools/tune.js rescales per era. */
  D.ERA_SCALE = S.map(function (x) { return 30 * x; });

  /* Staff jobs. Staff live in housing (buildings with `house`) and arrive over time. Workers draw no wages (Nov 2026); `in` is what a job consumes.
     A job either converts `in` to `out`, or performs a craft (`craft`, crafts per second per worker). */
  D.JOBS = [
    { id: 'copyist', kind: 'research', name: 'Apprentice', era: 0, req: null, next: 'assistant', out: { notes: 0.6 }, 'in': {}, text: 'Fetches and carries, writes up your case notes and keeps the candle trimmed. Every trade starts this way.' },
    { id: 'physician', kind: 'clinic', cure: true, name: 'Barber-surgeon', era: 0, req: null, next: 'doctor', out: { notes: 0.5, coin: 0.05 }, 'in': { patients: 0.004 }, text: 'Shaves, bleeds, sets bones and dresses wounds for a small fee, and tells you what he sees.' },
    { id: 'burner', kind: 'industry', name: 'Charcoal burner', era: 0, req: null, out: { fuel: 0.5 }, 'in': {}, text: 'Stacks wood under turf and lets it smoulder for days.' },
    { id: 'scholar', kind: 'research', name: 'Scholar', era: 0, req: 'fabrica', next: 'philosopher', out: { knowledge: 0.12 }, 'in': { notes: 0.25, specimens: 0.006 }, text: 'Reads Galen against the opened body and writes down where they disagree.' },
    { id: 'prosector', kind: 'research', name: 'Prosector', era: 0, req: 'fabrica', out: { specimens: 0.015 }, 'in': {}, text: 'Prepares the bodies of the executed for the anatomy lesson.' },
    { id: 'glassmaker', kind: 'industry', name: 'Glassmaker', era: 0, req: 'glassmaking', out: { glass: 0.1 }, 'in': { fuel: 0.4 }, text: 'Feeds the furnace and pulls clear glass from crushed pebbles and plant ash.' },
    { id: 'grinder', kind: 'industry', until: 3, name: 'Lens grinder', era: 0, req: 'lensgrinding', craft: 'lens', rate: 0.04, 'in': {}, text: 'Grinds discs of glass against a brass lap. The first ones are mostly scrap.' },
    { id: 'printer', kind: 'industry', until: 3, name: 'Printer', era: 0, req: 'printing', craft: 'treatise', rate: 0.016, 'in': {}, text: 'Sets type, pulls proofs and prints the sheets. Binding is another trade.' },
    { id: 'philosopher', kind: 'research', name: 'Natural philosopher', era: 1, req: 'royal_society', next: 'professor', out: { knowledge: 0.9 }, 'in': { notes: 1 }, text: 'Experiments, corresponds and publishes.' },
    { id: 'founder', kind: 'industry', until: 4, name: 'Brass founder', era: 1, req: 'micrographia', out: { brass: 0.08 }, 'in': { fuel: 0.8 }, text: 'Melts copper with zinc ore into a metal that can be turned and threaded.' },
    { id: 'instrument', kind: 'industry', until: 3, name: 'Instrument maker', era: 1, req: 'leeuwenhoek', craft: 'microscope', rate: 0.016, 'in': {}, text: 'Fits lenses into brass tubes that hold their focus.' },
    { id: 'doctor', kind: 'clinic', cure: true, name: 'Physician', era: 1, req: 'lind', next: 'oncologist', out: { notes: 3, cases: 0.05 }, 'in': { patients: 0.03 }, text: 'University-trained and Latin-speaking. Walks the wards, examines each patient and writes up the history.' },
    { id: 'surgeon', kind: 'clinic', cure: true, name: 'Hospital surgeon', era: 1, req: 'hospital', out: { cases: 0.05, knowledge: 0.2 }, 'in': { patients: 0.01 }, text: 'Treats what can be treated and writes up every case.' },
    { id: 'editor', kind: 'research', until: 3, name: 'Editor', era: 1, req: 'transactions', craft: 'journal', rate: 0.008, 'in': {}, text: 'Turns letters and case reports into a volume others can cite.' },
    { id: 'assistant', kind: 'research', name: 'Lab assistant', era: 2, req: 'university', next: 'gradstudent', out: { notes: 5 }, 'in': {}, text: 'Washes the glassware, sets up the apparatus and keeps the laboratory book. Faraday started this way, under Davy, in 1813.' },
    { id: 'professor', kind: 'research', name: 'Professor', era: 2, req: 'university', out: { knowledge: 6 }, 'in': { notes: 0.5 }, text: 'Lectures, runs a laboratory and trains the next generation.' },
    { id: 'miner', kind: 'industry', name: 'Collier', era: 2, req: 'coal_gas', out: { coal: 0.6 }, 'in': {}, text: 'Cuts coal underground for the gasworks and the boilers.' },
    { id: 'chemist', kind: 'research', name: 'Organic chemist', era: 2, req: 'organic_chem', out: { reagents: 0.05, knowledge: 3 }, 'in': { tar: 0.08, glass: 0.05 }, text: 'Distils and purifies. Breaks a great deal of glassware.' },
    { id: 'histologist', kind: 'research', until: 5, name: 'Histologist', era: 2, req: 'staining', craft: 'section', rate: 0.024, 'in': {}, text: 'Fixes, embeds, cuts and stains tissue thinner than paper.' },
    { id: 'electrician', kind: 'industry', until: 4, name: 'Electrician', era: 2, req: 'electricity', craft: 'tube', rate: 0.008, 'in': {}, text: 'Blows and pumps evacuated tubes and wires the coils that drive them.' },
    { id: 'radiochemist', kind: 'industry', until: 3, name: 'Radiochemist', era: 3, req: 'radioactivity', craft: 'radium', rate: 0.0032, 'in': {}, text: 'Dissolves, precipitates and recrystallises tonnes of ore residue, by hand, for years.' },
    { id: 'technician', kind: 'research', name: 'Culture technician', era: 3, req: 'tissue_culture', out: { cells: 0.04 }, 'in': { reagents: 0.05, glass: 0.05 }, text: 'Keeps cells alive in sterile glass, and throws out the ones that are not.' },
    { id: 'keeper', kind: 'research', name: 'Animal keeper', era: 3, req: 'institutes', out: { mice: 0.03 }, 'in': {}, text: 'Breeds mice for the laboratory; once strains are inbred, brother to sister, generation after generation.' },
    { id: 'investigator', kind: 'research', name: 'Investigator', era: 3, req: 'institutes', next: 'molbio', out: { data: 0.4, knowledge: 60 }, 'in': { cells: 0.02, mice: 0.005 }, text: 'Designs experiments, runs them and writes them up.' },
    { id: 'gradstudent', kind: 'research', name: 'Graduate student', era: 4, req: 'nih', out: { notes: 30, data: 1 }, 'in': {}, text: 'Runs the bench work for a doctorate on a training grant, and keeps the laboratory book late into the night.' },
    { id: 'oncologist', kind: 'clinic', cure: true, name: 'Oncologist', era: 4, req: 'combo', out: { cases: 3, data: 3 }, 'in': { patients: 0.5 }, text: 'A new specialty: gives drugs in combinations and schedules, measures each response and records it.' },
    { id: 'pharmacologist', kind: 'research', name: 'Pharmacologist', era: 4, req: 'ccnsc', out: { compounds: 0.04, data: 2 }, 'in': { reagents: 0.4, mice: 0.03 }, text: 'Tests each compound against a transplanted mouse leukaemia.' },
    { id: 'molbio', kind: 'research', name: 'Molecular biologist', era: 4, req: 'double_helix', out: { data: 6, knowledge: 800, enzymes: 0.01 }, 'in': { cells: 0.05, reagents: 0.05 }, text: 'Phage, gels, radioactive labels and long nights.' },
    { id: 'immunologist', kind: 'research', name: 'Immunologist', era: 4, req: 'hybridoma', craft: 'antibody', rate: 0.002, 'in': {}, text: 'Fuses spleen cells with myeloma cells and screens thousands of clones.' },
    { id: 'programmer', kind: 'industry', name: 'Programmer', era: 4, req: 'computers', out: { compute: 2 }, 'in': { power: 0.5 }, text: 'Writes the programs and feeds the punched cards.' },
    { id: 'genomicist', kind: 'research', name: 'Genomicist', era: 5, req: 'hgp', out: { seq: 0.02, data: 40 }, 'in': { reagents: 2, enzymes: 0.2, compute: 2 }, text: 'Prepares libraries and keeps the sequencers running.' },
    { id: 'bioprocess', kind: 'industry', name: 'Bioprocess engineer', era: 5, req: 'humanised', craft: 'biologic', rate: 0.003, 'in': {}, text: 'Runs steel bioreactors of hamster cells that secrete antibody.' },
    { id: 'bioinformatician', kind: 'research', name: 'Bioinformatician', era: 5, req: 'tcga', out: { knowledge: 3e4, data: 60 }, 'in': { seq: 0.01, compute: 5 }, text: 'Aligns reads, calls mutations, and finds the signal in the noise.' },
    { id: 'vectorlab', kind: 'research', name: 'Virologist', era: 6, req: 'car_t', craft: 'vector', rate: 0.0015, 'in': {}, text: 'Packages genes into disabled viruses, batch by batch, and tests every batch.' },
    { id: 'manufacturer', kind: 'industry', name: 'Cell manufacturer', era: 6, req: 'car_t', craft: 'dose', rate: 0.002, 'in': {}, text: 'Collects a patient’s T cells, engineers them and grows them in a clean room.' },
    { id: 'rnachemist', kind: 'industry', name: 'RNA chemist', era: 6, req: 'modified_mrna', craft: 'mrna_batch', rate: 0.004, 'in': {}, text: 'Transcribes modified RNA in vitro and wraps it in lipid.' },
    { id: 'designer', kind: 'research', name: 'Protein designer', era: 7, req: 'ai_design', craft: 'design', rate: 0.003, 'in': {}, text: 'Asks a model for a binder, then makes and tests what it suggests.' }
  ];

  /* Buildings. cost grows by `ratio` per unit. out/in = per-second flows; cap = extra storage; house = staff housing;
     boost = {job: fraction} added to that job's output per building. */
  D.BUILDINGS = [
    // era 0
    { id: 'lodgings', name: 'Lodgings', era: 0, req: null, cost: { coin: 10, notes: 6 }, ratio: 1.22, house: 1, text: 'Rooms above a shop for two more pairs of hands.' },
    { id: 'patron', name: 'Patron', era: 0, req: null, cost: { notes: 20 }, ratio: 1.22, out: { coin: 0.1 }, text: 'A dedication on the title page; a purse in return.' },
    { id: 'strongbox', name: 'Strongbox', era: 0, req: null, cost: { coin: 40 }, ratio: 1.18, cap: { coin: 100 }, text: 'Iron-bound, two locks, kept under the bed.' },
    { id: 'study', name: 'Study', era: 0, req: null, cost: { coin: 25 }, ratio: 1.22, cap: { notes: 50, knowledge: 30 }, text: 'Shelves, a lockable chest and a table by the window.' },
    { id: 'theatre', name: 'Anatomy theatre', era: 0, req: 'fabrica', cost: { coin: 90, notes: 40 }, ratio: 1.4, cap: { specimens: 6 }, boost: { prosector: 0.3, scholar: 0.05 }, text: 'Steep tiers around a table, standing room only. Padua\'s, the first permanent one, opened in 1595.' },
    { id: 'woodshed', name: 'Wood store', era: 0, req: 'glassmaking', cost: { coin: 30 }, ratio: 1.2, cap: { fuel: 80, glass: 30 }, text: 'Dry storage for charcoal and finished glass.' },
    { id: 'furnace', name: 'Glass furnace', era: 0, req: 'glassmaking', cost: { coin: 70, fuel: 30 }, ratio: 1.35, boost: { glassmaker: 0.25 }, text: 'A beehive of brick that holds its heat overnight.' },
    { id: 'papermill', name: 'Paper mill', era: 0, req: 'printing', cost: { coin: 60 }, ratio: 1.3, out: { paper: 0.08 }, cap: { paper: 40 }, text: 'Rags beaten to pulp by a water wheel.' },
    { id: 'library', name: 'Library', era: 0, req: 'printing', cost: { coin: 80, paper: 30 }, ratio: 1.3, cap: { knowledge: 70, notes: 40 }, boost: { scholar: 0.1 }, text: 'Printed books, chained to the desks.' },
    { id: 'infirmary', name: 'Infirmary', era: 0, req: 'casebook', cost: { coin: 50, notes: 30 }, ratio: 1.3, cap: { patients: 8 }, boost: { physician: 0.15 }, out: { patients: 0.02 }, text: 'Six beds and a nursing sister.' },
    // era 1
    { id: 'college', name: 'College', era: 1, req: 'royal_society', cost: { coin: 600, knowledge: 100 }, ratio: 1.25, house: 3, text: 'Rooms for Fellows, a hall and a laboratory in the cellar.' },
    { id: 'coffeehouse', name: 'Coffee house', era: 1, req: 'royal_society', cost: { coin: 300 }, ratio: 1.3, out: { notes: 1 }, boost: { philosopher: 0.08 }, text: 'Where experiments are argued over before they are published.' },
    { id: 'lectures', name: 'Public lecture series', era: 1, req: 'royal_society', cost: { knowledge: 300 }, ratio: 1.22, out: { coin: 1.2 }, text: 'Knowledge, sold by subscription.' },
    { id: 'bank', name: 'Bank account', era: 1, req: 'royal_society', cost: { coin: 400 }, ratio: 1.2, cap: { coin: 500 }, text: 'Your money kept by goldsmiths, who give you a note for it.' },
    { id: 'archive1', name: 'Repository', era: 1, req: 'royal_society', cost: { coin: 350, paper: 60 }, ratio: 1.2, cap: { knowledge: 600, notes: 300, paper: 100 }, text: 'The Society’s collection of curiosities and papers.' },
    { id: 'cabinet', name: 'Anatomical cabinet', era: 1, req: 'royal_society', cost: { coin: 450, specimens: 4 }, ratio: 1.18, cap: { specimens: 30, cases: 40 }, text: 'Preparations in spirit, labelled and shelved, as in John Hunter’s collection.' },
    { id: 'foundry', name: 'Foundry', era: 1, req: 'micrographia', cost: { coin: 500 }, ratio: 1.3, cap: { brass: 60, fuel: 150 }, boost: { founder: 0.2 }, text: 'A casting floor and a lathe.' },
    { id: 'ward', name: 'Hospital ward', era: 1, req: 'hospital', cost: { coin: 700 }, ratio: 1.3, out: { patients: 0.03 }, cap: { patients: 25, cases: 50 }, boost: { doctor: 0.05 }, text: 'Beds for the incurable. Their histories become your evidence.' },
    // era 2
    { id: 'campus', name: 'University campus', era: 2, req: 'university', cost: { coin: 1e4, knowledge: 3000 }, ratio: 1.25, house: 6, text: 'Lecture halls, institutes, and students who do the counting.' },
    { id: 'fees', name: 'Medical school', era: 2, req: 'university', cost: { knowledge: 6000 }, ratio: 1.22, out: { coin: 15 }, text: 'Tuition and textbook royalties.' },
    { id: 'treasury', name: 'Endowment', era: 2, req: 'university', cost: { coin: 8000 }, ratio: 1.2, cap: { coin: 50000, knowledge: 2e4 }, text: 'Invested capital and a university library.' },
    { id: 'gasworks', name: 'Gasworks', era: 2, req: 'coal_gas', cost: { coin: 3000 }, ratio: 1.3, out: { tar: 0.8, coin: 4 }, 'in': { coal: 0.8 }, text: 'Bakes coal into lighting gas and coke. Coal tar condenses out of the gas as it cools.' },
    { id: 'coalyard', name: 'Coal yard', era: 2, req: 'coal_gas', cost: { coin: 3000 }, ratio: 1.2, cap: { coal: 300, tar: 100 }, text: 'Bunkers, a railway siding and tarred barrels.' },
    { id: 'dyeworks', name: 'Dye works', era: 2, req: 'aniline', cost: { coin: 9000, tar: 40 }, ratio: 1.3, out: { dyes: 0.05 }, 'in': { tar: 0.15 }, cap: { dyes: 60 }, text: 'Turns coal tar into mauve, magenta and methylene blue.' },
    { id: 'chemlab', name: 'Chemical laboratory', era: 2, req: 'organic_chem', cost: { coin: 8000, glass: 60 }, ratio: 1.3, cap: { reagents: 100, tar: 60, glass: 300 }, boost: { chemist: 0.15 }, text: 'Fume cupboards, balances and shelves of labelled bottles.' },
    { id: 'pathlab', name: 'Pathology institute', era: 2, req: 'muller', cost: { coin: 1.5e4, microscopes: 4 }, ratio: 1.3, out: { specimens: 0.08 }, cap: { specimens: 60 }, boost: { histologist: 0.2 }, text: 'Every tumour removed is sliced, mounted and described.' },
    { id: 'cancerhospital', name: 'Cancer hospital', era: 2, req: 'cancer_hospital', cost: { coin: 2e4 }, ratio: 1.3, out: { patients: 0.15 }, cap: { patients: 120, cases: 300 }, boost: { doctor: 0.1 }, text: 'A hospital for one disease only.' },
    { id: 'powerhouse', name: 'Power station', era: 2, req: 'electricity', cost: { coin: 2.5e4 }, ratio: 1.3, out: { power: 1 }, 'in': { coal: 0.6 }, cap: { power: 100 }, text: 'Steam engines driving dynamos.' },
    { id: 'warehouse', name: 'Warehouse', era: 2, req: 'university', cost: { coin: 5000 }, ratio: 1.17, cap: { specimens: 120, notes: 600, coal: 500, tar: 200, dyes: 100, reagents: 200, glass: 300, brass: 200, paper: 300, fuel: 300, cases: 300 }, text: 'Brick, iron columns, a hoist and a clerk with a ledger.' },
    // era 3
    { id: 'institute', name: 'Research institute', era: 3, req: 'institutes', cost: { coin: 3e5, knowledge: 1e5 }, ratio: 1.25, house: 10, text: 'Full-time investigators with no patients and no teaching.' },
    { id: 'foundation', name: 'Philanthropic foundation', era: 3, req: 'institutes', cost: { knowledge: 2e5 }, ratio: 1.22, out: { coin: 150 }, text: 'Industrial fortunes looking for a legacy.' },
    { id: 'vault', name: 'Investment trust', era: 3, req: 'institutes', cost: { coin: 2e5 }, ratio: 1.2, cap: { coin: 6e5, knowledge: 4e5, data: 500 }, text: 'Endowment, archive and card index.' },
    { id: 'mine', name: 'Ore contract', era: 3, req: 'radioactivity', cost: { coin: 2e5 }, ratio: 1.3, out: { ore: 0.4 }, cap: { ore: 500 }, text: 'Pitchblende residues bought by the tonne from the mines at Joachimsthal.' },
    { id: 'radiumclinic', name: 'Radium institute', era: 3, req: 'radium_therapy', cost: { coin: 4e5, radium: 1 }, ratio: 1.3, out: { patients: 0.5 }, cap: { patients: 400 }, text: 'Patients travel a long way to sit near a few milligrams of radium salt.' },
    { id: 'cultureroom', name: 'Tissue culture room', era: 3, req: 'tissue_culture', cost: { coin: 1.5e5, glass: 400 }, ratio: 1.3, cap: { cells: 80, reagents: 200 }, boost: { technician: 0.2 }, text: 'A sterile room, an incubator and racks of glass.' },
    { id: 'mouseroom', name: 'Mouse room', era: 3, req: 'inbred_mice', cost: { coin: 1.2e5 }, ratio: 1.3, cap: { mice: 60 }, boost: { keeper: 0.2 }, text: 'Cages, bedding and breeding records.' },
    { id: 'grid', name: 'Grid connection', era: 3, req: 'institutes', cost: { coin: 1.5e5 }, ratio: 1.3, out: { power: 8 }, cap: { power: 500, coal: 1000 }, text: 'Power from the national grid, no longer your own boilers.' },
    { id: 'labstores', name: 'Laboratory stores', era: 3, req: 'institutes', cost: { coin: 1e5 }, ratio: 1.17, cap: { cells: 120, mice: 60, data: 1500, ore: 1000, reagents: 600, specimens: 400, glass: 600, dyes: 200, tar: 400, power: 300 }, text: 'Shelves of chemicals, a cold room and a records office.' },
    // era 4
    { id: 'campus4', name: 'Research park', era: 4, req: 'nih', cost: { coin: 4e6, knowledge: 1e6 }, ratio: 1.25, house: 20, text: 'Laboratory blocks around a lawn, and a car park.' },
    { id: 'federal', name: 'Federal research grant', era: 4, req: 'nih', cost: { knowledge: 3e6 }, ratio: 1.22, out: { coin: 2000 }, text: 'Peer-reviewed public money.' },
    { id: 'datastore', name: 'Records centre', era: 4, req: 'nih', cost: { coin: 2.5e6 }, ratio: 1.2, cap: { coin: 1.5e7, knowledge: 6e6, data: 2e4 }, text: 'Microfilm, magnetic tape and an accounts department.' },
    { id: 'reactor', name: 'Isotope supply', era: 4, req: 'isotopes_program', cost: { coin: 3e6 }, ratio: 1.3, out: { isotopes: 0.04 }, cap: { isotopes: 40 }, text: 'Radioisotopes ordered from a national reactor and delivered in lead.' },
    { id: 'cellbank', name: 'Cell bank', era: 4, req: 'hela', cost: { coin: 2e6 }, ratio: 1.3, out: { celllines: 0.05 }, 'in': { reagents: 0.2 }, cap: { celllines: 100, cells: 300 }, text: 'Immortal human cells, frozen in liquid nitrogen and shipped by post.' },
    { id: 'screening', name: 'Screening programme', era: 4, req: 'ccnsc', cost: { coin: 3e6 }, ratio: 1.3, cap: { compounds: 120 }, boost: { pharmacologist: 0.15 }, text: 'Thousands of chemicals a year tested against mouse leukaemias.' },
    { id: 'enzymelab', name: 'Enzyme preparation', era: 4, req: 'recombinant', cost: { coin: 3e6 }, ratio: 1.3, out: { enzymes: 0.05 }, 'in': { reagents: 0.3, cells: 0.05 }, cap: { enzymes: 100 }, text: 'Restriction enzymes and ligases purified from bacteria.' },
    { id: 'cancercentre', name: 'Comprehensive cancer centre', era: 4, req: 'cancer_act', cost: { coin: 6e6 }, ratio: 1.3, out: { patients: 4 }, cap: { patients: 3000 }, boost: { oncologist: 0.1 }, text: 'Research, treatment and trials under one roof.' },
    { id: 'mainframe', name: 'Computer centre', era: 4, req: 'computers', cost: { coin: 4e6 }, ratio: 1.3, cap: { compute: 2000, power: 3000 }, boost: { programmer: 0.2 }, text: 'Air-conditioned, raised floor, magnetic tape.' },
    { id: 'chemplant', name: 'Fine chemicals plant', era: 4, req: 'ccnsc', cost: { coin: 2e6 }, ratio: 1.3, out: { reagents: 4 }, 'in': { power: 2 }, cap: { reagents: 2000, tar: 1000 }, text: 'Reagents made from petroleum and bought by the drum instead of made by the flask.' },
    { id: 'coldstore', name: 'Cold store', era: 4, req: 'hela', cost: { coin: 1.5e6 }, ratio: 1.17, cap: { celllines: 400, enzymes: 400, compounds: 400, isotopes: 40, mice: 300, cells: 400, data: 3e4, reagents: 3000 }, text: 'Liquid-nitrogen dewars, minus-eighty freezers and a lead-lined safe.' },
    { id: 'alarm', name: 'Freezer alarm', era: 4, req: 'hela', cost: { coin: 8e5 }, ratio: 1, max: 1, needAny: ['coldstore', 'biorepository', 'autostore'], text: 'A thermocouple, a dialler and a rota of people who will answer the phone at 3 a.m. Without it, a \u221280 freezer will fail sooner or later.' },
    // era 5
    { id: 'campus5', name: 'Science park', era: 5, req: 'ras', cost: { coin: 6e7, knowledge: 1e7 }, ratio: 1.25, house: 40, text: 'Spin-outs, incubators and shared equipment.' },
    { id: 'spinout', name: 'Biotech spin-out', era: 5, req: 'ras', cost: { knowledge: 4e7 }, ratio: 1.22, out: { coin: 3e4 }, text: 'Patents, venture capital and royalties.' },
    { id: 'substation', name: 'High-voltage substation', era: 5, req: 'hgp', cost: { coin: 3e7 }, ratio: 1.25, out: { power: 60 }, cap: { power: 2000 }, text: 'A transformer yard and a dedicated feed from the transmission grid.' },
    { id: 'datacentre', name: 'Data centre', era: 5, req: 'hgp', cost: { coin: 4e7 }, ratio: 1.3, cap: { compute: 5e4, seq: 400, data: 4e5 }, out: { compute: 10 }, 'in': { power: 10 }, text: 'Racks of processors aligning reads through the night.' },
    { id: 'fund', name: 'Endowment fund', era: 5, req: 'ras', cost: { coin: 3e7 }, ratio: 1.2, cap: { coin: 2.5e8, knowledge: 1e8 }, text: 'A professionally managed portfolio.' },
    { id: 'network', name: 'Trial network site', era: 5, req: 'gcp', cost: { coin: 6e7 }, ratio: 1.3, out: { patients: 12 }, cap: { patients: 2e4 }, text: 'Community hospitals enrolling to shared protocols.' },
    { id: 'hts', name: 'High-throughput screen', era: 5, req: 'hts_tech', cost: { coin: 5e7 }, ratio: 1.3, out: { compounds: 1 }, 'in': { reagents: 3, power: 5 }, cap: { compounds: 3000 }, text: 'Robots, 384-well plates and a library of a million molecules.' },
    { id: 'bioreactor', name: 'Bioreactor hall', era: 5, req: 'humanised', cost: { coin: 8e7 }, ratio: 1.3, boost: { bioprocess: 0.2 }, cap: { celllines: 1000, reagents: 1e4 }, text: 'Stainless steel vessels of 10,000 litres.' },
    { id: 'kitsupplier', name: 'Reagent-kit supplier', era: 5, req: 'pcr', cost: { coin: 4e7 }, ratio: 1.25, out: { enzymes: 1.5 }, 'in': { reagents: 2, power: 2 }, cap: { enzymes: 2000 }, text: 'Restriction enzymes, polymerases and ligases bought from a catalogue, in ice, overnight.' },
    { id: 'chemsupplier', name: 'Laboratory chemical supplier', era: 5, req: 'ras', cost: { coin: 2.5e7 }, ratio: 1.22, out: { reagents: 25 }, 'in': { power: 5 }, cap: { reagents: 2e4 }, text: 'A catalogue of a hundred thousand purified chemicals, delivered next day.' },
    { id: 'cellfactory', name: 'Contract cell-culture facility', era: 5, req: 'hts_tech', cost: { coin: 5e7 }, ratio: 1.25, out: { celllines: 2.5 }, 'in': { reagents: 3, power: 2 }, cap: { celllines: 3000 }, text: 'Characterised, mycoplasma-tested cell lines grown to order.' },
    { id: 'seqcore', name: 'Sequencing centre', era: 5, req: 'ngs', cost: { coin: 6e7 }, ratio: 1.3, out: { seq: 0.4 }, 'in': { reagents: 4, enzymes: 0.5, power: 8 }, cap: { seq: 2000 }, text: 'Millions of reactions in parallel on one flow cell.' },
    { id: 'biorepository', name: 'Biorepository', era: 5, req: 'ras', cost: { coin: 2e7 }, ratio: 1.17, cap: { celllines: 5000, enzymes: 4000, compounds: 6000, mice: 3000, seq: 400, isotopes: 300, cells: 3000, reagents: 2e4 }, text: 'Barcoded samples in automated freezers.' },
    // era 6
    { id: 'campus6', name: 'Biomedical campus', era: 6, req: 'checkpoint', cost: { coin: 6e8, knowledge: 1e8 }, ratio: 1.25, house: 80, text: 'Hospital, institute and industry on one site.' },
    { id: 'pharma', name: 'Pharma partnership', era: 6, req: 'checkpoint', cost: { knowledge: 4e8 }, ratio: 1.22, out: { coin: 8e5 }, text: 'Licensing deals and milestone payments.' },
    { id: 'cloud', name: 'Cloud contract', era: 6, req: 'checkpoint', cost: { coin: 4e8 }, ratio: 1.2, cap: { coin: 1.5e9, knowledge: 1e9, data: 5e6, compute: 5e5, seq: 2e4 }, text: 'Storage and accounts that grow with what you put in them.' },
    { id: 'globalnet', name: 'Global trial network', era: 6, req: 'basket', cost: { coin: 6e8 }, ratio: 1.3, out: { patients: 60 }, cap: { patients: 2e5 }, text: 'One protocol, forty countries.' },
    { id: 'cleanroom', name: 'GMP clean room', era: 6, req: 'car_t', cost: { coin: 8e8 }, ratio: 1.3, boost: { manufacturer: 0.2, vectorlab: 0.15 }, text: 'Graded air, gowning rooms and a quality department that signs off every batch.' },
    { id: 'gpufarm', name: 'GPU cluster', era: 6, req: 'deep_learning', cost: { coin: 5e8 }, ratio: 1.3, out: { compute: 400 }, 'in': { power: 60 }, cap: { compute: 2e6, power: 1e5 }, text: 'Graphics processors repurposed to train neural networks.' },
    { id: 'bulkchem', name: 'Bulk reagent contract', era: 6, req: 'checkpoint', cost: { coin: 3e8 }, ratio: 1.22, out: { reagents: 300 }, 'in': { power: 20 }, cap: { reagents: 3e5 }, text: 'Buffers, media and solvents by the tanker, made to clinical-grade standards.' },
    { id: 'enzymeplant', name: 'Recombinant enzyme plant', era: 6, req: 'crispr', cost: { coin: 4e8 }, ratio: 1.25, out: { enzymes: 25 }, 'in': { reagents: 20, power: 10 }, cap: { enzymes: 2e4 }, text: 'Engineered bacteria in fermenters, making enzymes by the kilogram.' },
    { id: 'organoids', name: 'Organoid biobank', era: 6, req: 'checkpoint', cost: { coin: 5e8 }, ratio: 1.25, out: { celllines: 40 }, 'in': { reagents: 30, power: 10 }, cap: { celllines: 4e4 }, text: 'Miniature tumours grown from patients’ own biopsies, one line per patient.' },
    { id: 'massspec', name: 'Mass-spectrometry suite', era: 6, req: 'immunopeptidomics', cost: { coin: 1e9 }, ratio: 1.3, out: { data: 2000 }, 'in': { reagents: 20, power: 20 }, text: 'Weighs the peptides a tumour actually displays to the immune system.' },
    { id: 'singlecell', name: 'Single-cell core', era: 6, req: 'single_cell', cost: { coin: 6e8 }, ratio: 1.3, out: { data: 1500 }, 'in': { seq: 0.2, reagents: 10 }, text: 'A tumour read one cell at a time.' },
    { id: 'autostore', name: 'Automated biobank', era: 6, req: 'checkpoint', cost: { coin: 3e8 }, ratio: 1.17, cap: { celllines: 3e4, enzymes: 3e4, compounds: 3e4, isotopes: 2000, seq: 1e4, mice: 2e4, reagents: 2e5 }, text: 'Robots that fetch any of ten million tubes on request.' },
    // era 7
    { id: 'campus7', name: 'Distributed institute', era: 7, req: 'platform_trials', cost: { coin: 8e9, knowledge: 1e9 }, ratio: 1.25, house: 150, text: 'Laboratories on every continent, one shared notebook.' },
    { id: 'consortium', name: 'Global health consortium', era: 7, req: 'platform_trials', cost: { knowledge: 5e9 }, ratio: 1.22, out: { coin: 8e6 }, text: 'Governments and funders pooling budgets against one disease.' },
    { id: 'platform', name: 'Decentralised trial platform', era: 7, req: 'platform_trials', cost: { coin: 1e10 }, ratio: 1.3, out: { patients: 400 }, cap: { patients: 3e6 }, text: 'Every willing patient, wherever they live, can enrol.' },
    { id: 'ppa', name: 'Dedicated power contract', era: 7, req: 'ai_design', cost: { coin: 5e9 }, ratio: 1.25, out: { power: 1500 }, cap: { power: 2e4 }, text: 'The whole output of a power plant, contracted for before the data centre is built.' },
    { id: 'aidc', name: 'AI datacentre', era: 7, req: 'ai_design', cost: { coin: 8e9 }, ratio: 1.3, out: { compute: 6000 }, 'in': { power: 400 }, cap: { compute: 5e7, power: 1e6, data: 1e8, coin: 2e10, knowledge: 2e10 }, text: 'Models that propose binders, receptors and trial designs.' },
    { id: 'atlasb', name: 'Living tumour atlas', era: 7, req: 'atlas', cost: { coin: 6e9 }, ratio: 1.3, out: { data: 3e4 }, 'in': { seq: 2, compute: 50 }, text: 'Spatial maps of every tumour, updated with each biopsy.' },
    { id: 'cloudlab', name: 'Cloud laboratory', era: 7, req: 'platform_trials', cost: { coin: 4e9 }, ratio: 1.17, cap: { compounds: 3e5, seq: 2e5, celllines: 2e5, enzymes: 2e5, isotopes: 2e4, reagents: 2e6 }, text: 'Remote-controlled laboratories that store and run everything for you.' },
    { id: 'biofoundry', name: 'Biofoundry', era: 7, req: 'allogeneic', cost: { coin: 1e10 }, ratio: 1.3, boost: { manufacturer: 0.3, vectorlab: 0.3, designer: 0.2 }, text: 'Automated design–build–test for engineered cells.' }
  ];

  /* Crafted resources. Unit cost = base * max(floor, (1 + made / k) ^ -b): each is very hard to make at first and gets
     easier with cumulative output (a learning curve, as in Wright's law), and further with process technologies. */
  D.CRAFTS = [
    { id: 'lens', name: 'Grind a lens', out: 'lenses', req: 'lensgrinding', cost: { glass: 10, coin: 4 }, learn: { k: 6, b: 0.55, floor: 0.2 }, text: 'Hours with abrasive and a brass lap.' },
    { id: 'treatise', name: 'Write a treatise', out: 'treatises', req: 'printing', cost: { paper: 25, knowledge: 20 }, learn: { k: 20, b: 0.25, floor: 0.5 }, text: 'A bound argument, illustrated, in Latin.' },
    { id: 'microscope', name: 'Build a microscope', out: 'microscopes', req: 'leeuwenhoek', cost: { lenses: 4, brass: 20, coin: 120 }, learn: { k: 4, b: 0.5, floor: 0.25 }, text: 'Lenses mounted in brass, focused by a screw.' },
    { id: 'journal', name: 'Publish a journal', out: 'journals', req: 'transactions', cost: { treatises: 2, cases: 25, paper: 60 }, learn: { k: 10, b: 0.3, floor: 0.4 }, text: 'A year of reports, printed, indexed and sold through the booksellers.' },
    { id: 'section', name: 'Prepare a stained section', out: 'sections', req: 'staining', cost: { specimens: 2, dyes: 3, glass: 3, coin: 300 }, learn: { k: 15, b: 0.5, floor: 0.15 }, text: 'Fix, embed, cut, mount, stain.' },
    { id: 'tube', name: 'Build an X-ray tube', out: 'tubes', req: 'electricity', cost: { glass: 40, brass: 30, power: 30, coin: 2000 }, learn: { k: 5, b: 0.45, floor: 0.2 }, text: 'An evacuated glass bulb with a cathode, a target and a high-voltage coil.' },
    { id: 'radium', name: 'Extract radium', out: 'radium', req: 'radioactivity', cost: { ore: 400, reagents: 40, coin: 2e4 }, learn: { k: 3, b: 0.6, floor: 0.04 }, text: 'Tonnes of residue for a pinch of glowing salt.' },
    { id: 'antibody', name: 'Raise a monoclonal antibody', out: 'antibodies', req: 'hybridoma', cost: { mice: 3, celllines: 6, reagents: 60, coin: 2e5 }, learn: { k: 6, b: 0.5, floor: 0.1 }, text: 'Immunise, fuse, screen, clone, and screen again.' },
    { id: 'biologic', name: 'Manufacture a biologic batch', out: 'biologics', req: 'humanised', cost: { antibodies: 2, celllines: 20, reagents: 400, coin: 4e6 }, learn: { k: 8, b: 0.5, floor: 0.08 }, text: 'Weeks in a bioreactor, then chromatography and release testing.' },
    { id: 'vector', name: 'Produce a vector batch', out: 'vectors', req: 'car_t', cost: { celllines: 200, enzymes: 80, reagents: 3000, coin: 1.5e7 }, learn: { k: 15, b: 0.6, floor: 0.2 }, text: 'Transfect producer cells, harvest, purify, titre, test for replication-competent virus.' },
    { id: 'dose', name: 'Manufacture a CAR-T dose', out: 'doses', req: 'car_t', cost: { vectors: 1, biologics: 2, patients: 1, coin: 8e6 }, learn: { k: 20, b: 0.5, floor: 0.25 }, text: 'Collect, activate, transduce, expand, freeze, ship.' },
    { id: 'mrna_batch', name: 'Make an mRNA batch', out: 'mrna', req: 'modified_mrna', cost: { enzymes: 40, reagents: 600, coin: 2e7 }, learn: { k: 20, b: 0.5, floor: 0.25 }, text: 'Transcribe, cap, purify, formulate in lipid nanoparticles.' },
    { id: 'design', name: 'Design a protein', out: 'designs', req: 'ai_design', cost: { compute: 1e5, data: 1e5, coin: 3e8 }, learn: { k: 15, b: 0.55, floor: 0.25 }, text: 'Generate, filter, synthesise, test.' }
  ];

  /* Clinical trials. A trial enrols patients one by one from the Patients pool and pays a per-patient cost; nothing happens by
     waiting alone. When enrolment is complete the result is a statistical test: power depends on the number enrolled (N), the
     therapy's true effect size d and the noise of the design (sigma), roughly power = Phi(d*sqrt(N)/(2*sigma) - 1.96).
     The player chooses N from an estimate of d that improves with every completed stage. */
  D.TRIALS = {
    stages: function (era) { return era <= 3 ? 1 : era === 4 ? 2 : 3; },
    names: { 1: ['Case series'], 2: ['Pilot study', 'Randomised trial'], 3: ['Phase I', 'Phase II', 'Phase III'] },
    dEra: [1.1, 1.0, 0.9, 0.75, 0.6, 0.5, 0.45, 0.6],      // default true effect sizes by era (overridden per therapy)
    nScale: [0.25, 0.5, 1, 2, 4, 8, 16, 32],              // patients per "statistical patient": trials grow with the era
    setup: [20, 400, 6000, 1e5, 2e6, 3e7, 2e8, 1.5e9],      // coin to open a trial (multiplied by therapy weight)
    perPt: [1, 15, 150, 2000, 3e4, 2e5, 1e6, 1e7],        // coin per patient enrolled
    enrol: [0.05, 0.1, 0.25, 0.6, 2, 6, 20, 80],          // maximum patients enrolled per second per trial, by era
    targets: [0.5, 0.8, 0.95],                            // offered sample sizes: estimated power of 50%, 80%, 95%
    phase1N: 6, phase1P: 0.8                              // Phase I: small safety study, success probability
  };

  /* Staff scale (Nov 2026): twice the people, each doing half as much, so there are hands enough for every job while a fully
     staffed institution makes what it did before. Housing is doubled; every job's output, inputs, wages and craft rate halved. */
  D.STAFF_SCALE = 2;
  D.JOBS.forEach(function (j) {
    ['out', 'in'].forEach(function (k) { if (j[k]) for (var r in j[k]) j[k][r] /= D.STAFF_SCALE; });
    if (j.rate) j.rate /= D.STAFF_SCALE;
  });
  D.BUILDINGS.forEach(function (b) { if (b.house) b.house *= D.STAFF_SCALE; });

  if (typeof module === 'object' && module.exports) module.exports = D;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
