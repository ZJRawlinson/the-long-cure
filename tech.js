/* The Long Cure — technology tree v2 (mechanics; historical prose lives in text_*.js).
   T(id, era, year, name, w, extraCost, requires, effects, options)
   Knowledge cost = w * ERA_SCALE[era]; extraCost adds other resources; options.cost overrides entirely.
   Effects:
     ['b', building, mult]   building output          ['j', job, mult]        job output
     ['jin', job, res, mult] job consumption of res   ['r', res, mult]        all production of res
     ['cap', res, mult]      storage of res           ['craft', craft, mult]  cost of a crafted resource
     ['click', mult] ['clickKn', x]                   ['pop', mult]           staff arrival rate
     ['house', mult]         housing                  trial design: ['sigma', mult] ['enrol', mult] ['nmult', mult]
     ['slot', n] ['auto'] ['p1', +p] ['bio']
   Options:
     rv: reveal condition {res:{}, made:{}, bld:{}, job:{}, appr:n}. Until it is met the technology is hidden; if it has a
         `hint`, a "???" entry with the hint is shown instead. Once met, it stays revealed.
     auto: discovered by chance, free, as soon as it is revealed and its other conditions hold.
     big, opens (era index), needApproved, needAll, theory, cause, ledger, spec, win. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var L = [];
  function T(id, era, year, name, w, x, req, fx, o) {
    var t = { id: id, era: era, year: year, name: name, w: w, x: x || {}, req: req || [], fx: fx || [] };
    if (o) for (var k in o) t[k] = o[k];
    L.push(t);
  }

  // ───────── Era 0 · Humours (1543–1660)
  T('fabrica', 0, 1543, 'Human dissection', 0, null, [], [], { cost: { notes: 15 } });
  T('printing', 0, 1543, 'The printed treatise', 1, { coin: 25 }, ['fabrica'], [['j', 'scholar', 1.3]]);
  T('casebook', 0, 1606, 'Systematic case books', 1.5, { notes: 50, patients: 6 }, ['fabrica'], [['j', 'copyist', 1.5], ['click', 2]],
    { rv: { res: { patients: 5 } }, hint: 'Your patients’ histories lie on loose sheets. A town surgeon in Payerne is keeping his by the hundred.' });
  T('pare', 0, 1564, 'Ligature and gentle surgery', 2, { patients: 8, specimens: 2 }, ['fabrica'], [['j', 'physician', 1.3]],
    { rv: { res: { specimens: 2 } }, hint: 'An army barber-surgeon runs out of boiling oil for gunshot wounds. The men he dresses with egg yolk and rose oil do better.' });
  T('glassmaking', 0, 1450, 'Cristallo glass', 2.5, { fuel: 30 }, ['printing'], [],
    { rv: { res: { fuel: 25 } }, hint: 'Charcoal is cheap. On Murano, crushed river pebbles and purified plant ash come out of the furnace clear.' });
  T('lensgrinding', 0, 1608, 'Lens grinding', 4, { glass: 20, treatises: 1 }, ['glassmaking'], [],
    { rv: { res: { glass: 15 } }, hint: 'Spectacle makers in the Low Countries grind glass into discs that make small print large.' });
  T('circulation', 0, 1628, 'Circulation of the blood', 8, { specimens: 5, treatises: 2 }, ['printing'], [['r', 'knowledge', 1.25]],
    { rv: { res: { specimens: 4 } }, hint: 'Measure how much blood the heart pushes out in an hour. It is more than the body could possibly make.' });
  T('compound_microscope', 0, 1624, 'The compound microscope', 10, { lenses: 4, treatises: 2 }, ['lensgrinding'], [['clickKn', 0.05], ['j', 'copyist', 1.5]],
    { rv: { made: { lens: 3 } }, hint: 'Two lenses in one tube, held apart: a fly becomes as large as a lamb.' });
  T('lymphatics', 0, 1627, 'Lacteals and lymphatics', 14, { specimens: 10 }, ['circulation'], [['j', 'prosector', 1.5]],
    { rv: { bld: { theatre: 2 } }, hint: 'A dog opened alive soon after a meal shows milky threads in its mesentery that are neither arteries nor veins.' });
  T('bills', 0, 1662, 'Bills of Mortality', 18, { notes: 250, patients: 15 }, ['casebook'], [['b', 'patron', 2]],
    { ledger: 'count', rv: { res: { patients: 12 } }, hint: 'London’s parish clerks count burials every week and total them each year. Nobody has asked what the totals show.' });
  T('royal_society', 0, 1660, 'The learned society', 35, { treatises: 8, lenses: 6, coin: 250 }, ['circulation', 'compound_microscope'], [['r', 'knowledge', 1.3], ['capAll', 2]],
    { big: true, opens: 1, rv: { made: { treatise: 5 } }, hint: 'Men who experiment want somewhere to show each other what they have found.' });

  // ───────── Era 1 · Animalcules (1660–1800)
  T('micrographia', 1, 1665, 'Micrographia', 1, { lenses: 10, treatises: 4 }, [], [['j', 'philosopher', 1.2]]);
  T('transactions', 1, 1665, 'The scientific journal', 1.5, { treatises: 6, paper: 80 }, [], [['b', 'lectures', 1.5]]);
  T('hospital', 1, 1740, 'The cancer ward', 3, { coin: 1200, patients: 15 }, [], [],
    { rv: { res: { patients: 12 } }, hint: 'In Reims a canon endows beds for those the other hospitals turn away.' });
  T('leeuwenhoek', 1, 1676, 'Single-lens microscopy', 3, { lenses: 18, brass: 10 }, ['micrographia'], [['click', 2], ['craft', 'lens', 0.7]],
    { rv: { made: { lens: 12 } }, hint: 'A draper in Delft melts tiny beads of glass and sees creatures in rainwater.' });
  T('ramazzini', 1, 1700, 'Diseases of workers', 5, { cases: 40, journals: 1 }, ['hospital'], [['b', 'lectures', 1.5]], { cause: 'Occupation and way of life (Ramazzini)' });
  T('lymph_theory', 1, 1700, 'The lymph theory', 5, { journals: 1 }, ['lymphatics'], [['r', 'knowledge', 1.2]],
    { theory: 'Cancer is fermenting, degenerating lymph (Stahl and Hoffmann).' });
  T('lind', 1, 1747, 'The comparative trial', 8, { patients: 25, cases: 50 }, ['hospital'], [['sigma', 0.75]],
    { rv: { res: { cases: 40 } }, hint: 'A naval surgeon gives each pair of sick sailors a different remedy, and compares.' });
  T('morgagni', 1, 1761, 'Pathological anatomy', 12, { specimens: 50, cases: 80, journals: 2 }, ['hospital'], [['j', 'surgeon', 1.5]],
    { ledger: 'types', rv: { res: { cases: 60 } }, hint: 'An old professor in Padua sets the symptoms of some 700 patients beside what was found in each body after death.' });
  T('hunter', 1, 1786, 'Surgical science', 16, { specimens: 100, microscopes: 3 }, ['morgagni'], [['j', 'philosopher', 1.4]]);
  T('pott', 1, 1775, "Chimney sweeps' cancer", 20, { cases: 150, journals: 3 }, ['ramazzini'], [],
    { cause: 'Soot (Pott)', rv: { res: { cases: 120 } }, hint: 'The same rare cancer keeps appearing in the case books, always in men of one trade that they entered as small boys.' });
  T('vaccination', 1, 1796, 'Vaccination', 28, { patients: 60, journals: 3 }, ['lind'], [['b', 'lectures', 2], ['pop', 1.5]]);
  T('bichat', 1, 1800, 'The doctrine of tissues', 55, { specimens: 250, microscopes: 6, journals: 6 }, ['morgagni', 'lind'], [['r', 'knowledge', 1.5], ['capAll', 2]], { big: true, opens: 2 });

  // ───────── Era 2 · The Cell (1800–1895)
  T('university', 2, 1810, 'The research university', 1, { journals: 4 }, [], []);
  T('coal_gas', 2, 1812, 'Coal gas', 1.2, { coin: 1500, fuel: 150 }, [], []);
  T('cancer_hospital', 2, 1851, 'The cancer hospital', 1.5, { coin: 1.5e4, cases: 300 }, ['university'], [],
    { rv: { res: { cases: 250 } }, hint: 'A London surgeon whose wife died of cancer says nothing at all is known of the disease, and wants a hospital to study it.' });
  T('achromat', 2, 1830, 'The achromatic microscope', 2, { lenses: 50, microscopes: 6 }, [], [['craft', 'microscope', 0.6], ['j', 'instrument', 1.5]]);
  T('organic_chem', 2, 1828, 'Organic synthesis', 2.5, { coal: 200, glass: 100 }, ['coal_gas'], [],
    { rv: { res: { tar: 15 } }, hint: 'A chemist in Berlin heats ammonium cyanate and gets urea, which was supposed to need a kidney.' });
  T('cell_theory', 2, 1839, 'Cell theory', 3, { microscopes: 8 }, ['achromat'], [['r', 'knowledge', 1.3]]);
  T('muller', 2, 1838, 'Tumours are made of cells', 4, { specimens: 300, microscopes: 8 }, ['achromat'], [],
    { theory: 'Tumours are built of cells, like healthy tissue (Müller).' });
  T('mendel', 2, 1866, 'Experiments on plant hybrids', 2, { notes: 5000 }, ['university'], []);
  T('anaesthesia', 2, 1846, 'Ether anaesthesia', 5, { reagents: 50, patients: 80 }, ['organic_chem'], [['j', 'surgeon', 1.5]],
    { rv: { res: { reagents: 25 } }, hint: 'Students inhale ether at parties, fall over, and feel nothing.' });
  T('aniline', 2, 1856, 'Aniline dyes', 6, { tar: 60, reagents: 30 }, ['organic_chem'], [['b', 'fees', 1.5]],
    { rv: { res: { tar: 50 } }, hint: 'A student trying to make quinine from coal tar gets a purple residue that will not wash out of silk.' });
  T('staining', 2, 1876, 'Histological staining', 9, { dyes: 25, specimens: 150 }, ['aniline', 'muller'], [],
    { rv: { res: { dyes: 12 } }, hint: 'Some dyes colour some parts of a cell and leave the rest alone.' });
  T('virchow', 2, 1858, 'Cellular pathology', 8, { sections: 12 }, ['cell_theory', 'staining'], [['j', 'professor', 1.4]],
    { big: true, theory: 'Every cell from a cell: cancer is a disease of cells (Virchow).', rv: { made: { section: 8 } }, hint: 'Under the lens, every cell in a tumour seems to have come from another cell.' });
  T('germ_theory', 2, 1882, 'Germ theory', 10, { microscopes: 15, dyes: 40 }, ['cell_theory'], [['r', 'knowledge', 1.2]]);
  T('antisepsis', 2, 1867, 'Antiseptic surgery', 12, { reagents: 150, patients: 150 }, ['cell_theory', 'anaesthesia'], [['j', 'surgeon', 1.5]],
    { rv: { res: { reagents: 80 } }, hint: 'In Carlisle a coal-tar product called carbolic acid takes the smell out of sewage.' });
  T('billroth', 2, 1881, 'Visceral surgery', 14, { patients: 300, cases: 600 }, ['antisepsis'], []);
  T('mitosis', 2, 1882, 'Mitosis and chromosomes', 16, { sections: 50 }, ['staining'], [['r', 'knowledge', 1.25]]);
  T('halsted', 2, 1894, 'The radical operation', 18, { patients: 500, cases: 800 }, ['antisepsis'], []);
  T('seed_soil', 2, 1889, 'Seed and soil', 20, { specimens: 1500, sections: 80 }, ['virchow'], [['b', 'cancerhospital', 2]], { ledger: 'spread' });
  T('coley', 2, 1891, "Coley's toxins", 22, { cases: 1200 }, ['germ_theory'], []);
  T('microtome', 2, 1886, 'Microtome and paraffin section', 24, { brass: 300, sections: 40 }, ['staining'], [['craft', 'section', 0.5], ['j', 'histologist', 1.5]]);
  T('borosilicate', 2, 1893, 'Borosilicate glassware', 26, { glass: 1500, reagents: 400 }, ['organic_chem'], [['j', 'chemist', 1.6], ['jin', 'chemist', 'glass', 0.25], ['craft', 'section', 0.8]],
    { rv: { res: { reagents: 300 } }, hint: 'Your chemists’ glassware keeps cracking in the flame. In Jena a glassmaker is adding boron to his melts.' });
  T('electricity', 2, 1882, 'Electric power', 28, { coal: 2500, brass: 300 }, ['coal_gas', 'university'], []);
  T('xrays', 2, 1895, 'A new kind of rays', 0, null, ['electricity', 'virchow'], [['r', 'knowledge', 1.5], ['capAll', 2]],
    { big: true, opens: 3, needApproved: 3, auto: true, cost: {}, rv: { made: { tube: 3 } }, hint: 'Run a current through an evacuated tube in a dark room, and watch the bench.' });

  // ───────── Era 3 · Rays (1895–1945)
  T('institutes', 3, 1901, 'The research institute', 1, { journals: 20 }, [], []);
  T('radioactivity', 3, 1898, 'Radioactivity and radium', 0, null, [], [], { big: true, auto: true, cost: {},
    rv: { made: { tube: 6 }, res: { reagents: 600 } }, hint: 'Uranium salts left in a drawer fog a photographic plate wrapped in black paper.' });
  T('xray_therapy', 3, 1899, 'Röntgen therapy', 2, { tubes: 8, patients: 250 }, [], []);
  T('beatson', 3, 1896, 'Hormone dependence of breast cancer', 2.5, { patients: 250, cases: 1000 }, [], []);
  T('mendel2', 3, 1900, 'Mendel rediscovered', 3, { journals: 15 }, ['mendel'], [['r', 'knowledge', 1.3]]);
  T('transfusion', 3, 1901, 'Blood groups', 3.5, { patients: 400 }, [], [['j', 'surgeon', 1.5]]);
  T('radium_therapy', 3, 1903, 'Radium therapy', 4, { radium: 2 }, ['radioactivity'], [],
    { rv: { made: { radium: 1 } }, hint: 'Pierre Curie straps a tube of radium to his arm. Weeks later the skin underneath has ulcerated.' });
  T('boveri', 3, 1914, 'Chromosome theory of cancer', 5, { sections: 250 }, ['mendel2'], [['j', 'investigator', 1.3]],
    { theory: 'Cancer arises from a cell with damaged chromosomes (Boveri).' });
  T('tissue_culture', 3, 1907, 'Tissue culture', 6, { glass: 1200, reagents: 1200 }, ['institutes'], []);
  T('magic_bullet', 3, 1909, 'The magic bullet', 7, { reagents: 2500, dyes: 400 }, ['institutes'], [['b', 'foundation', 1.5]],
    { rv: { res: { dyes: 300 } }, hint: 'If a dye can stain one kind of cell and not another, perhaps a poison can be made to do the same.' });
  T('rous', 3, 1911, 'A tumour virus', 8, { cells: 25, data: 40 }, ['tissue_culture'], [], { cause: 'Viruses (Rous)' });
  T('warburg', 3, 1924, 'Tumour metabolism', 12, { cells: 30, data: 120 }, ['tissue_culture'], [['j', 'investigator', 1.2]]);
  T('coal_tar', 3, 1915, 'Chemical carcinogenesis', 10, { tar: 2500, data: 80 }, ['tissue_culture'], [],
    { cause: 'Coal tar and its hydrocarbons (Yamagiwa)', rv: { res: { data: 50 } }, hint: 'Paint coal tar on a rabbit’s ear, every few days, for months.' });
  T('inbred_mice', 3, 1929, 'Inbred mice', 12, { data: 120 }, ['mendel2', 'tissue_culture'], []);
  T('muller_x', 3, 1927, 'X-rays cause mutations', 14, { mice: 30, data: 300 }, ['mendel2', 'xray_therapy'], [['j', 'keeper', 1.5]], { cause: 'Ionising radiation (Muller)' });
  T('fisher', 3, 1935, 'The design of experiments', 16, { data: 500 }, ['institutes'], [['sigma', 0.8], ['r', 'knowledge', 1.2]]);
  T('fractionation', 3, 1934, 'Fractionated radiotherapy', 18, { tubes: 25, data: 600 }, ['xray_therapy'], []);
  T('pap', 3, 1943, 'The cervical smear', 20, { sections: 600, patients: 1500 }, ['boveri'], []);
  T('congo_ore', 3, 1922, 'A richer ore', 21, { ore: 1500, radium: 3 }, ['radium_therapy'], [['craft', 'radium', 0.35], ['b', 'mine', 3]],
    { rv: { made: { radium: 3 } }, hint: 'A seam of uranium ore far richer than Bohemia’s is found in Katanga.' });
  T('penicillin', 3, 1928, 'Penicillin', 0, null, ['magic_bullet', 'tissue_culture'], [['pop', 1.5], ['j', 'surgeon', 1.5]],
    { big: true, auto: true, cost: {}, rv: { res: { cells: 40 } }, hint: 'Leave a culture plate on the bench over the summer holiday.' });
  T('modern_surgery', 3, 1933, 'Surgery of the chest and skull', 24, { patients: 2000 }, ['transfusion'], []);
  T('electron', 3, 1931, 'The electron microscope', 26, { power: 400, microscopes: 25 }, ['institutes'], [['j', 'investigator', 1.5], ['j', 'technician', 1.3]]);
  T('nci', 3, 1937, 'A national cancer institute', 28, { data: 1000 }, ['institutes'], [['b', 'foundation', 2]]);
  T('huggins', 3, 1941, 'Hormone dependence of prostate cancer', 30, { data: 1200, patients: 2000 }, ['beatson'], []);
  T('avery', 3, 1944, 'The transforming principle is DNA', 34, { data: 2000, mice: 50 }, ['inbred_mice'], [['r', 'knowledge', 1.25]]);
  T('mustard', 3, 1942, 'Nitrogen mustard', 60, { data: 3000, reagents: 8000 }, ['magic_bullet', 'fisher'], [['r', 'knowledge', 1.5], ['capAll', 2]],
    { big: true, opens: 4, needApproved: 10 });

  // ───────── Era 4 · Molecules (1945–1982)
  T('nih', 4, 1946, 'Peer-reviewed public funding', 1, null, [], []);
  T('isotopes_program', 4, 1946, 'Reactor isotopes', 1.2, { power: 2000 }, [], []);
  T('farber', 4, 1948, 'Antifolates', 1.5, { patients: 1500, reagents: 1.5e4 }, [], []);
  T('rct', 4, 1948, 'The randomised controlled trial', 2, { patients: 2000, data: 4000 }, [], [['sigma', 0.7]]);
  T('double_helix', 4, 1953, 'The double helix', 3, { data: 5000 }, [], [['r', 'knowledge', 1.3]], { big: true });
  T('hela', 4, 1951, 'HeLa', 3.5, { cells: 250 }, [], []);
  T('computers', 4, 1951, 'The stored-program computer', 3.8, { power: 4000 }, ['nih'], []);
  T('doll_hill', 4, 1950, 'Smoking and lung cancer', 4, { patients: 4000, compute: 40, data: 6000 }, ['rct'], [],
    { cause: 'Tobacco smoke (Doll & Hill; Wynder & Graham)', rv: { res: { compute: 20 } }, hint: 'Ask 649 men with lung cancer how many cigarettes they smoked, and ask 649 men without it.' });
  T('megavoltage', 4, 1951, 'Megavoltage radiotherapy', 5, { isotopes: 8 }, ['isotopes_program'], []);
  T('ccnsc', 4, 1955, 'National drug screening', 6, { mice: 150 }, ['farber'], []);
  T('antimetabolites', 4, 1957, 'Rational antimetabolites', 7, { compounds: 40 }, ['ccnsc'], []);
  T('li', 4, 1956, 'A solid tumour cured by drugs', 8, { compounds: 50, patients: 2500 }, ['farber'], [['p1', 0.05]]);
  T('coop_groups', 4, 1955, 'Cooperative trial groups', 9, { patients: 3000 }, ['rct'], [['enrol', 2], ['slot', 1]]);
  T('bmt', 4, 1957, 'Bone-marrow transplantation', 10, { celllines: 80, data: 1.5e4 }, ['hela'], []);
  T('philadelphia', 4, 1960, 'The Philadelphia chromosome', 11, { celllines: 120, sections: 1500 }, ['hela'], [['r', 'data', 1.5]]);
  T('mrna', 4, 1961, 'Messenger RNA', 12, { data: 2.5e4 }, ['double_helix'], [['j', 'molbio', 1.5]], { big: true });
  T('combo', 4, 1964, 'Combination chemotherapy', 14, { compounds: 150 }, ['antimetabolites'], []);
  T('natural_products', 4, 1958, 'Drugs from plants', 15, { compounds: 200 }, ['ccnsc'], [['b', 'screening', 2], ['j', 'pharmacologist', 1.5]]);
  T('cisplatin', 4, 1965, 'Platinum', 0, null, ['ccnsc'], [], { auto: true, cost: {}, rv: { res: { compounds: 200, power: 2000 } },
    hint: 'Bacteria grown between two electrodes stop dividing. The current is not what stops them.' });
  T('mammography', 4, 1963, 'Mammographic screening', 18, { tubes: 150 }, ['rct'], []);
  T('reverse_transcriptase', 4, 1970, 'Reverse transcriptase', 19, { cells: 1500, data: 4e4 }, ['mrna'], [['r', 'data', 1.5]]);
  T('cancer_act', 4, 1971, 'The National Cancer Act', 20, { patients: 5000 }, ['nih'], [['b', 'federal', 2]]);
  T('two_hit', 4, 1971, 'The two-hit hypothesis', 22, { data: 5e4 }, ['double_helix'], [['r', 'knowledge', 1.2]],
    { rv: { res: { cases: 5000 } }, hint: 'Retinoblastoma runs in some families and appears out of nowhere in others. Count the tumours per child.' });
  T('recombinant', 4, 1973, 'Recombinant DNA', 24, { celllines: 250, data: 6e4 }, ['reverse_transcriptase'], [['j', 'molbio', 1.5]]);
  T('ct', 4, 1971, 'Computed tomography', 26, { compute: 2500, tubes: 250 }, ['computers'], [['b', 'cancercentre', 2]], { ledger: 'stage' });
  T('hybridoma', 4, 1975, 'Monoclonal antibodies', 28, { mice: 300, celllines: 250 }, ['hela'], []);
  T('src', 4, 1976, 'Proto-oncogenes', 32, { enzymes: 150, data: 1.2e5 }, ['recombinant'], [['r', 'knowledge', 1.3]],
    { big: true, theory: 'Cancer genes are altered versions of our own genes (Bishop & Varmus).' });
  T('sanger', 4, 1977, 'DNA sequencing', 34, { enzymes: 250, compute: 3000 }, ['recombinant'], []);
  T('adjuvant', 4, 1976, 'Adjuvant therapy and smaller operations', 36, { patients: 8000 }, ['combo', 'coop_groups'], []);
  T('tamoxifen', 4, 1977, 'Anti-oestrogens', 38, { compounds: 600 }, ['ccnsc'], []);
  T('p53', 4, 1979, 'p53', 40, { antibodies: 3 }, ['src', 'hybridoma'], [['r', 'knowledge', 1.1]]);
  T('ras', 4, 1982, 'A human oncogene', 70, { data: 2.5e5, enzymes: 400, antibodies: 5 }, ['src', 'sanger'], [['r', 'knowledge', 1.5], ['capAll', 2]],
    { big: true, opens: 5, needApproved: 18 });

  // ───────── Era 5 · Targets (1982–2010; the era opens with the first human oncogene, 1982)
  T('hbv', 5, 1981, 'Hepatitis B vaccine', 1, { patients: 2e4 }, [], [], { cause: 'Hepatitis B virus (hepatitis C followed in 1989)' });
  T('hpylori', 5, 1982, 'Helicobacter pylori', 1.5, { sections: 1e4 }, [], [], { cause: 'Helicobacter pylori (Marshall & Warren)',
    rv: { res: { sections: 6000 } }, hint: 'A pathologist in Perth keeps seeing curved bacteria in stomach biopsies, where bacteria are not supposed to live.' });
  T('hpv', 5, 1983, 'Papillomavirus and cervical cancer', 2, { celllines: 2000, enzymes: 1000 }, [], [], { cause: 'Human papillomavirus (zur Hausen)' });
  T('pcr', 5, 1983, 'Polymerase chain reaction', 2.5, { enzymes: 1500 }, [], [['j', 'genomicist', 2], ['r', 'enzymes', 1.5]]);
  T('gcp', 5, 1996, 'Good Clinical Practice', 3, { patients: 3e4 }, [], [['p1', 0.05], ['sigma', 0.95]]);
  T('lhrh', 5, 1985, 'Medical castration and PSA', 3.5, { compounds: 4000 }, [], []);
  T('ctu', 5, 1985, 'Clinical trials units', 4, { patients: 4e4, compute: 2e4 }, ['gcp'], [['auto'], ['slot', 1]]);
  T('rb', 5, 1986, 'Tumour suppressors cloned', 4.5, { enzymes: 3000 }, ['two_hit'], [['r', 'knowledge', 1.2]]);
  T('humanised', 5, 1984, 'Chimeric and humanised antibodies', 5, { antibodies: 10 }, ['hybridoma'], []);
  T('her2', 5, 1987, 'HER2', 6, { antibodies: 12, sections: 2e4 }, [], []);
  T('atra', 5, 1988, 'Differentiation therapy', 7, { compounds: 6000 }, [], []);
  T('hts_tech', 5, 1990, 'High-throughput screening', 8, { compounds: 8000, compute: 3e4 }, [], []);
  T('car_concept', 5, 1989, 'Chimeric antigen receptors', 9, { antibodies: 15, celllines: 3000 }, ['hybridoma'], []);
  T('brca', 5, 1994, 'BRCA1 and BRCA2', 10, { seq: 5 }, ['rb'], [], { cause: 'Inherited mutations (BRCA1/2, RB1, TP53, mismatch repair)' });
  T('colonoscopy', 5, 1993, 'The adenoma–carcinoma sequence', 11, { sections: 3e4 }, ['rb'], []);
  T('checkpoints_found', 5, 1996, 'Immune checkpoints', 12, { antibodies: 20, mice: 3000 }, [], [],
    { rv: { made: { antibody: 15 } }, hint: 'Block one molecule on a T cell and the mouse rejects its tumour.' });
  T('microarray_tech', 5, 1995, 'Expression microarrays', 13, { enzymes: 4000, compute: 5e4 }, ['pcr'], [['j', 'genomicist', 1.5], ['r', 'data', 1.3]]);
  T('survivin', 5, 1997, 'Survivin', 13.5, { antibodies: 8, enzymes: 3000 }, ['pcr'], [['r', 'data', 1.15]]);
  T('rituximab', 5, 1997, 'Anti-CD20 antibody', 14, { biologics: 3 }, ['humanised'], []);
  T('trastuzumab', 5, 1998, 'Anti-HER2 antibody: trastuzumab', 15, { biologics: 3 }, ['her2', 'humanised'], []);
  T('protocols', 5, 1990, 'Risk-adapted protocols', 16, { patients: 5e4, data: 5e5 }, ['combo'], [['nmult', 0.9]]);
  T('taxanes', 5, 1992, 'Taxanes and aromatase inhibitors', 17, { compounds: 1e4 }, ['natural_products'], []);
  T('hallmarks', 5, 2000, 'The hallmarks of cancer', 18, { data: 8e5 }, ['rb'], [['r', 'knowledge', 1.3]],
    { ledger: 'hallmarks', theory: 'Cancer is a disease of the genome: a handful of acquired capabilities (Hanahan & Weinberg).' });
  T('hgp', 5, 2001, 'The human genome', 20, { compute: 1.5e5, enzymes: 6000 }, ['pcr'], [['r', 'knowledge', 1.2]], { big: true });
  T('radioimmuno', 5, 2002, 'Radiolabelled antibodies', 20, { biologics: 6, isotopes: 60 }, ['rituximab'], []);
  T('imatinib', 5, 2001, 'A kinase inhibitor', 22, { compounds: 2e4, compute: 6e4 }, ['philadelphia', 'hts_tech'], []);
  T('angiogenesis', 5, 2004, 'Anti-angiogenesis', 23, { biologics: 6 }, ['humanised'], []);
  T('egfr', 5, 2004, 'EGFR mutations', 25, { seq: 80 }, ['hgp'], [['bio']],
    { rv: { res: { seq: 40 } }, hint: 'A few lung-cancer patients respond to a pill spectacularly and the rest not at all. Sequence the responders.' });
  T('modified_mrna', 5, 2005, 'Nucleoside-modified mRNA', 26, { enzymes: 2e4 }, ['mrna'], []);
  T('synthetic_lethality', 5, 2005, 'Synthetic lethality', 27, { compounds: 2e4, celllines: 2e4 }, ['brca'], []);
  T('stupp', 5, 2005, 'Chemoradiotherapy for glioblastoma', 28, { patients: 1e5 }, [], []);
  T('ngs', 5, 2005, 'Next-generation sequencing', 30, { seq: 150, compute: 2e5 }, ['hgp'], []);
  T('hpv_vaccine', 5, 2006, 'HPV vaccine', 32, { biologics: 10 }, ['hpv', 'recombinant'], []);
  T('tcga', 5, 2006, 'The Cancer Genome Atlas', 34, { seq: 1500 }, ['ngs'], [['r', 'knowledge', 1.3]]);
  T('sipuleucel', 5, 2010, 'A therapeutic cancer vaccine', 36, { celllines: 4e4 }, ['checkpoints_found'], []);
  T('checkpoint', 5, 2011, 'Checkpoint blockade', 70, { biologics: 20, data: 4e6 }, ['checkpoints_found', 'humanised'], [['r', 'knowledge', 1.5], ['capAll', 2]],
    { big: true, opens: 6, needApproved: 38 });

  // ───────── Era 6 · Immunity (2010–2025)
  T('htlv', 4, 1980, 'A human retrovirus', 7, { cells: 300, data: 2000 }, ['reverse_transcriptase'], [['r', 'data', 1.2]], { cause: 'Human T-cell leukaemia virus HTLV-1 (Poiesz, Gallo)', theory: 'Some human cancers are caused by viruses (Gallo; Hinuma and Yoshida).',
    rv: { res: { cells: 200 } }, hint: 'In a lymphocyte culture from a patient with a rare skin lymphoma, a particle that looks like a tumour virus of mice turns up. Is it in every such patient?' });
  T('pd1', 6, 2014, 'PD-1 blockade', 1, { biologics: 1400 }, [], []);
  T('oncolytic', 6, 2015, 'Oncolytic viruses', 9, { biologics: 900, celllines: 600 }, ['pd1'], [['j', 'manufacturer', 1.3]], { big: true });
  T('ldct', 6, 2011, 'Low-dose CT screening', 1.5, { patients: 8e5 }, [], []);
  T('arpi', 6, 2011, 'Androgen-receptor pathway inhibitors', 2, { compounds: 80000 }, [], []);
  T('deep_learning', 6, 2012, 'Deep learning', 2.5, { compute: 4.8e5 }, [], []);
  T('crispr', 6, 2012, 'CRISPR–Cas9', 3, { enzymes: 80000 }, [], [['j', 'molbio', 2], ['craft', 'dose', 0.85]], { big: true });
  T('car_t', 6, 2017, 'CAR-T cells', 4, { antibodies: 9600, celllines: 1.3e5 }, ['car_concept'], [], { big: true });
  T('btk', 6, 2013, 'BTK and BCL-2 inhibitors', 5, { compounds: 96000 }, [], []);
  T('parp', 6, 2014, 'PARP inhibitors', 6, { compounds: 96000 }, ['synthetic_lethality'], []);
  T('basket', 6, 2015, 'Basket and umbrella trials', 7, { seq: 8000 }, [], [['slot', 1], ['nmult', 0.8]]);
  T('signatures', 6, 2013, 'Mutational signatures', 8, { seq: 9600, compute: 8e5 }, ['tcga'], [['r', 'knowledge', 1.3]], { ledger: 'signatures' });
  T('single_cell', 6, 2015, 'Single-cell transcriptomics', 9, { seq: 8000 }, [], []);
  T('spatial', 6, 2018, 'Spatial proteomics', 19, { data: 2e7, compute: 1.6e6 }, ['single_cell'], [['r', 'data', 1.3], ['b', 'singlecell', 1.5]]);
  T('liquid_biopsy', 6, 2014, 'Circulating tumour DNA', 10, { seq: 13000 }, ['ngs'], [['nmult', 0.8]],
    { rv: { res: { seq: 4000 } }, hint: 'A pregnant woman’s routine screen picks up fragments of DNA that belong to neither her nor her baby.' });
  T('tki3', 6, 2018, 'Third-generation kinase inhibitors', 11, { compounds: 1.3e5 }, ['egfr'], []);
  T('cdk46', 6, 2015, 'CDK4/6 inhibitors', 12, { compounds: 1.3e5 }, [], []);
  T('agnostic', 6, 2017, 'Tissue-agnostic therapy', 13, { seq: 16000 }, ['pd1'], []);
  T('adc', 6, 2019, 'Antibody–drug conjugates', 14, { biologics: 2900, compounds: 80000 }, ['trastuzumab'], []);
  T('biobank', 6, 2018, 'Population genomics', 15, { seq: 32000 }, [], [['r', 'data', 1.5]]);
  T('kras', 6, 2021, 'Drugging KRAS', 16, { compute: 1.6e6, compounds: 1.6e5 }, ['deep_learning'], []);
  T('bispecific', 6, 2014, 'Bispecific antibodies: T-cell engagers', 17, { biologics: 3800 }, ['humanised'], []);
  T('lnp', 6, 2018, 'Lipid nanoparticles', 18, { mrna: 480 }, ['modified_mrna'], [['craft', 'mrna_batch', 0.5]]);
  T('alphafold', 6, 2021, 'AlphaFold 2: protein structure prediction', 20, { compute: 3.2e6 }, ['deep_learning'], [['b', 'hts', 5], ['b', 'gpufarm', 2]], { big: true });
  T('mrna_vaccine', 6, 2020, 'mRNA vaccines', 22, { mrna: 1900 }, ['lnp'], [['r', 'knowledge', 1.3], ['j', 'rnachemist', 2]], { big: true });
  T('metabolomics', 6, 2018, 'Metabolomics and oncometabolites', 10, { data: 1e7, compute: 8e5 }, ['warburg'], [['r', 'data', 1.2]]);
  T('radioligand', 6, 2022, 'Radioligand therapy', 24, { isotopes: 4800, compounds: 80000 }, [], []);
  T('immunopeptidomics', 6, 2016, 'Immunopeptidomics', 26, { compute: 2.4e6, data: 3.2e7 }, [], []);
  T('neoantigen', 6, 2023, 'Personalised neoantigen vaccines', 28, { mrna: 2900, seq: 48000 }, ['mrna_vaccine', 'signatures'], []);
  T('til', 6, 2024, 'Tumour-infiltrating lymphocytes', 30, { doses: 720 }, ['car_t'], []);
  T('solid_car', 6, 2025, 'CAR-T reaches solid tumours', 70, { doses: 2900, data: 8e7 }, ['car_t', 'crispr'], [['r', 'knowledge', 1.5], ['capAll', 2]],
    { big: true, opens: 7, needApproved: 47 });

  // ───────── Era 7 · The Frontier (speculative)
  T('platform_trials', 7, 2028, 'Adaptive platform trials', 1, { patients: 2.4e5 }, [], [['nmult', 0.6], ['enrol', 3], ['slot', 1]], { spec: true });
  T('ai_design', 7, 2029, 'Generative protein design', 2, { compute: 3.6e5 }, [], [], { spec: true });
  T('armoured', 7, 2030, 'Armoured CAR-T', 3, { doses: 550, designs: 60 }, ['ai_design'], [], { spec: true, big: true });
  T('atlas', 7, 2030, 'Living tumour atlases', 4, { seq: 12000 }, [], [], { spec: true });
  T('allogeneic', 7, 2031, 'Off-the-shelf cell therapy', 6, { doses: 1100 }, ['armoured'], [['craft', 'dose', 0.25], ['nmult', 0.9]], { spec: true });
  T('pan_ras', 7, 2031, 'Pan-RAS inhibitors', 8, { compounds: 1.2e5, designs: 120 }, ['ai_design'], [], { spec: true });
  T('rapid_proteomics', 7, 2033, 'Rapid tumour antigen proteomics', 10, { designs: 300, data: 6e7 }, ['ai_design'], [['craft', 'mrna_batch', 0.5]], { spec: true, big: true,
    rv: { bld: { massspec: 10 } }, hint: 'Your mass-spectrometry suites now read a tumour’s displayed peptides in a day. Could it be done in an hour?' });
  T('rop', 7, 2031, 'Recombinant overlapping peptides', 5, { compounds: 8e4, biologics: 2000 }, [], [], { spec: true });
  T('flash', 7, 2032, 'FLASH radiotherapy', 9, { power: 8000, compute: 1e6 }, [], [], { spec: true });
  T('hydrogel', 7, 2032, 'Tumour-responsive hydrogels', 7, { compounds: 1e5, designs: 150 }, ['ai_design'], [], { spec: true });
  T('alpha_conj', 7, 2033, 'Alpha-emitting antibody conjugates', 11, { biologics: 3000, isotopes: 6000 }, ['radioligand', 'radioimmuno'], [], { spec: true });
  T('engov', 7, 2033, 'Engineered oncolytic viruses', 8, { biologics: 1500, designs: 90 }, ['oncolytic', 'ai_design'], [['j', 'manufacturer', 1.2]], { spec: true });
  T('car_nk', 7, 2031, 'CAR-NK cells', 6, { doses: 600, celllines: 1e5 }, ['car_t'], [['craft', 'dose', 0.8]], { spec: true });
  T('in_vivo', 7, 2034, 'In vivo CAR-T', 14, { mrna: 3600 }, ['allogeneic', 'lnp'], [['craft', 'dose', 0.3]], { spec: true });
  T('bbb', 7, 2035, 'Crossing the blood–brain barrier', 18, { doses: 2700, designs: 420 }, ['armoured'], [], { spec: true });
  T('detection', 7, 2036, 'Universal early detection', 22, { seq: 48000 }, ['liquid_biopsy', 'atlas'], [], { spec: true });
  T('interception', 7, 2038, 'Cancer interception', 26, { mrna: 11000, designs: 1100 }, ['detection', 'rapid_proteomics'], [], { spec: true });
  T('sc_proteomics', 7, 2038, 'Single-cell proteomics', 15, { data: 4e7, compute: 2e6 }, ['spatial', 'immunopeptidomics'], [['r', 'data', 2], ['r', 'knowledge', 1.3]], { spec: true });
  T('cure', 7, 2040, 'The last ward', 60, { doses: 9000, designs: 2200 }, ['interception', 'in_vivo', 'bbb', 'pan_ras'], [], { spec: true, big: true, win: true, needAll: 0.95 });

  /* Discoveries that build on a treatment already in practice: they wait until it is approved. */
  var NEED_THER = {
    hunter: ['knife'], antisepsis: ['ether'], billroth: ['surgery'], halsted: ['surgery'],
    fractionation: ['xray'], huggins: ['oophorectomy'], modern_surgery: ['gastrectomy', 'mastectomy'], congo_ore: ['radium'],
    farber: ['mustine'], megavoltage: ['fraction'], combo: ['antifolate', 'antimet'], adjuvant: ['combochemo', 'mastectomy'], tamoxifen: ['oophorectomy'],
    protocols: ['combochemo'], radioimmuno: ['cd20'], stupp: ['thoracic', 'megavolt'], hpv_vaccine: ['smear'],
    car_t: ['transplant'], pd1: ['ctla4'], tki3: ['egfrtki'], adc: ['herceptin']
  };
  L.forEach(function (t) { if (NEED_THER[t.id]) t.needTher = NEED_THER[t.id]; });

  D.TECHS = L;
  if (typeof module === 'object' && module.exports) module.exports = L;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
