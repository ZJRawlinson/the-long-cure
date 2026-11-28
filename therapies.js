/* The Long Cure — therapies (mechanics only; historical text lives in text_*.js).
   H(id, era, year, name, requiresTech, weight, effects, options)
   effects: { tumourGroup: e } — each approved therapy removes fraction e of the remaining deaths in that group,
   so averted(group) = 1 - Π(1 - e). 'solid' and 'all' are shorthands expanded below.
   options.p overrides the success probability of every stage. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var L = [];
  var SOLID = ['breast', 'prostate', 'lung', 'bowel', 'gyn', 'uppergi', 'skin', 'hpb', 'brain', 'other'];
  var ALL = SOLID.concat(['blood', 'child']);
  function H(id, era, year, name, req, w, fx, o) {
    var e = {}, k, i;
    if (fx.all != null) for (i = 0; i < ALL.length; i++) e[ALL[i]] = fx.all;
    if (fx.solid != null) for (i = 0; i < SOLID.length; i++) e[SOLID[i]] = fx.solid;
    for (k in fx) if (k !== 'all' && k !== 'solid') e[k] = fx[k];
    var t = { id: id, era: era, year: year, name: name, req: req, w: w, fx: e };
    if (o) for (k in o) t[k] = o[k];
    L.push(t);
  }

  // Era 0–1
  H('knife', 0, 1564, 'Excision by the knife', 'pare', 1, { skin: 0.06, breast: 0.02, other: 0.02 });
  H('sweeps', 1, 1788, 'Washing rules for chimney sweeps', 'pott', 1, { skin: 0.03 });
  // Era 2
  H('ether', 2, 1846, 'Surgery under ether', 'anaesthesia', 1, { skin: 0.08, breast: 0.04, gyn: 0.02, other: 0.03 });
  H('caustic', 2, 1857, 'Caustic pastes', 'cancer_hospital', 0.6, { skin: 0.03, breast: 0.01 }, { p: 0.5 });
  H('surgery', 2, 1867, 'Anaesthetic, antiseptic surgery', 'antisepsis', 1, { skin: 0.40, breast: 0.12, bowel: 0.08, gyn: 0.08, other: 0.12, uppergi: 0.02, prostate: 0.03 });
  H('gastrectomy', 2, 1881, 'Resection of stomach and bowel', 'billroth', 1.2, { uppergi: 0.06, bowel: 0.10 });
  H('mastectomy', 2, 1894, 'Radical mastectomy', 'halsted', 1.2, { breast: 0.15 });
  H('coleytox', 2, 1893, "Coley's mixed toxins", 'coley', 0.8, { other: 0.02 }, { p: 0.35 });
  // Era 3
  H('xray', 3, 1899, 'X-ray therapy', 'xray_therapy', 1, { skin: 0.30, other: 0.05, breast: 0.03 });
  H('oophorectomy', 3, 1896, 'Oophorectomy for breast cancer', 'beatson', 0.6, { breast: 0.03 });
  H('radium', 3, 1903, 'Radium brachytherapy', 'radium_therapy', 1.2, { gyn: 0.20, other: 0.05, prostate: 0.03 });
  H('fraction', 3, 1934, 'Fractionated external-beam radiotherapy', 'fractionation', 1.5, { other: 0.12, gyn: 0.08, breast: 0.04, brain: 0.02, lung: 0.01 });
  H('smear', 3, 1943, 'Cervical smear screening', 'pap', 1.5, { gyn: 0.25 });
  H('thoracic', 3, 1933, 'Thoracic and neurosurgery', 'modern_surgery', 1.5, { lung: 0.05, brain: 0.05, uppergi: 0.03, hpb: 0.01 });
  H('adt', 3, 1941, 'Androgen deprivation', 'huggins', 1.5, { prostate: 0.12 });
  H('mustine', 3, 1946, 'Nitrogen mustard', 'mustard', 2, { blood: 0.03 });
  // Era 4
  H('antifolate', 4, 1948, 'Aminopterin and methotrexate', 'farber', 0.6, { child: 0.08, blood: 0.03, gyn: 0.01 });
  H('megavolt', 4, 1951, 'Cobalt units and linear accelerators', 'megavoltage', 1, { prostate: 0.15, gyn: 0.10, other: 0.12, blood: 0.08, breast: 0.06, brain: 0.04, lung: 0.03, uppergi: 0.03, bowel: 0.03 });
  H('tobacco', 4, 1964, 'Tobacco control', 'doll_hill', 1.5, { lung: 0.20, other: 0.06, uppergi: 0.04 });
  H('antimet', 4, 1957, '5-Fluorouracil and 6-mercaptopurine', 'antimetabolites', 1, { child: 0.10, bowel: 0.05, breast: 0.03 });
  H('combochemo', 4, 1967, 'Combination chemotherapy', 'combo', 1.5, { child: 0.50, blood: 0.25, other: 0.03 });
  H('transplant', 4, 1969, 'Bone-marrow transplantation', 'bmt', 1.5, { blood: 0.08, child: 0.05 });
  H('platinum', 4, 1978, 'Cisplatin', 'cisplatin', 1.5, { other: 0.12, gyn: 0.08, lung: 0.03, uppergi: 0.02 });
  H('mammo', 4, 1971, 'Mammographic screening', 'mammography', 1.5, { breast: 0.18 });
  H('adjuvantchemo', 4, 1976, 'Adjuvant chemotherapy with breast-conserving surgery', 'adjuvant', 2, { breast: 0.12, bowel: 0.10 });
  H('tamox', 4, 1977, 'Tamoxifen', 'tamoxifen', 2, { breast: 0.20 });
  // Era 5
  H('hbvvax', 5, 1984, 'Universal hepatitis B vaccination', 'hbv', 0.5, { hpb: 0.12 });
  H('eradication', 5, 1994, 'Helicobacter eradication', 'hpylori', 0.5, { uppergi: 0.10 });
  H('lhrha', 5, 1985, 'LHRH agonists with PSA monitoring', 'lhrh', 0.7, { prostate: 0.40 });
  H('atrato', 5, 1988, 'All-trans retinoic acid and arsenic trioxide', 'atra', 0.7, { blood: 0.03 });
  H('polypectomy', 5, 1993, 'Colonoscopic polypectomy screening', 'colonoscopy', 1, { bowel: 0.30 });
  H('cd20', 5, 1997, 'Rituximab', 'rituximab', 1, { blood: 0.12 });
  H('rit', 5, 2002, 'Radioimmunotherapy for lymphoma', 'radioimmuno', 0.6, { blood: 0.03 });
  H('herceptin', 5, 1998, 'Trastuzumab', 'trastuzumab', 1, { breast: 0.10, uppergi: 0.01 }, { trial: 'NSABP B-31 and NCCTG N9831' });
  H('riskadapted', 5, 1990, 'Risk-adapted paediatric protocols', 'protocols', 1, { child: 0.45, blood: 0.05 });
  H('taxane', 5, 1994, 'Taxanes and aromatase inhibitors', 'taxanes', 1.2, { breast: 0.10, gyn: 0.05, prostate: 0.03, lung: 0.02 });
  H('glivec', 5, 2001, 'Imatinib', 'imatinib', 1.5, { blood: 0.08, other: 0.02 }, { trial: 'IRIS' });
  H('bev', 5, 2004, 'Bevacizumab', 'angiogenesis', 1.5, { bowel: 0.03, gyn: 0.02, lung: 0.01 });
  H('egfrtki', 5, 2004, 'EGFR inhibitors in selected patients', 'egfr', 1.5, { lung: 0.05 });
  H('tmz', 5, 2005, 'Temozolomide with radiotherapy', 'stupp', 1.5, { brain: 0.04 }, { trial: 'EORTC–NCIC (Stupp)' });
  H('tmerect', 5, 2001, 'Total mesorectal excision with short-course radiotherapy', 'gcp', 0.8, { bowel: 0.05 }, { trial: 'Dutch TME trial' });
  H('magic', 5, 2006, 'Perioperative chemotherapy for stomach cancer', 'gcp', 0.8, { uppergi: 0.06 }, { trial: 'MAGIC' });
  H('psascreen', 5, 2009, 'PSA screening', 'lhrh', 0.8, { prostate: 0.04 }, { trial: 'ERSPC' });
  H('hpvvax', 5, 2006, 'HPV vaccination', 'hpv_vaccine', 2, { gyn: 0.30, other: 0.04 });
  H('provenge', 5, 2010, 'Sipuleucel-T', 'sipuleucel', 2, { prostate: 0.01 });
  // Era 6
  H('ctla4', 6, 2011, 'Ipilimumab', 'checkpoint', 0.5, { skin: 0.08 });
  H('antipd1', 6, 2014, 'Pembrolizumab and nivolumab', 'pd1', 0.6, { skin: 0.30, lung: 0.12, other: 0.12, uppergi: 0.03, gyn: 0.03, bowel: 0.02, blood: 0.02 });
  H('lungscreen', 6, 2011, 'Low-dose CT lung screening', 'ldct', 0.6, { lung: 0.08 }, { trial: 'NLST' });
  H('folfirinox', 6, 2011, 'FOLFIRINOX', 'gcp', 0.8, { hpb: 0.04 }, { trial: 'PRODIGE 4/ACCORD 11' });
  H('cross', 6, 2012, 'Chemoradiotherapy before oesophagectomy', 'gcp', 0.8, { uppergi: 0.06 }, { trial: 'CROSS' });
  H('cleopatra', 6, 2012, 'Pertuzumab with trastuzumab', 'trastuzumab', 0.8, { breast: 0.03 }, { trial: 'CLEOPATRA' });
  H('nivoipi', 6, 2015, 'Nivolumab with ipilimumab', 'pd1', 0.9, { skin: 0.08 }, { trial: 'CheckMate 067' });
  H('stampede', 6, 2016, 'Docetaxel with hormone therapy', 'taxanes', 0.8, { prostate: 0.04 }, { trial: 'STAMPEDE' });
  H('pacific', 6, 2017, 'Durvalumab after chemoradiotherapy', 'pd1', 0.9, { lung: 0.04 }, { trial: 'PACIFIC' });
  H('kn189', 6, 2018, 'Pembrolizumab with chemotherapy for lung cancer', 'pd1', 0.9, { lung: 0.05 }, { trial: 'KEYNOTE-189' });
  H('bispec2', 6, 2022, 'Bispecifics for myeloma and small-cell lung cancer', 'bispecific', 1, { blood: 0.06, lung: 0.02 }, { trial: 'MajesTEC-1 and DeLLphi-304' });
  H('tebentafusp', 6, 2022, 'Tebentafusp for uveal melanoma', 'bispecific', 0.8, { other: 0.02 }, { trial: 'IMCgp100-202' });
  H('arpis', 6, 2011, 'Abiraterone and enzalutamide', 'arpi', 0.7, { prostate: 0.12 });
  H('cart19', 6, 2017, 'CD19 and BCMA CAR-T cells', 'car_t', 1, { child: 0.25, blood: 0.12 });
  H('btki', 6, 2013, 'Ibrutinib and venetoclax', 'btk', 0.8, { blood: 0.10 });
  H('parpi', 6, 2014, 'Olaparib', 'parp', 0.8, { gyn: 0.06, breast: 0.03, prostate: 0.02, hpb: 0.01 });
  H('osimertinib', 6, 2018, 'Osimertinib and ALK inhibitors', 'tki3', 1, { lung: 0.05 });
  H('cdk', 6, 2015, 'CDK4/6 inhibitors', 'cdk46', 1, { breast: 0.04 });
  H('dmmr', 6, 2017, 'Checkpoint blockade for mismatch-repair-deficient tumours', 'agnostic', 1, { bowel: 0.04, gyn: 0.02 });
  H('adcs', 6, 2019, 'Trastuzumab deruxtecan', 'adc', 1.2, { breast: 0.08, other: 0.03, uppergi: 0.02, gyn: 0.02 });
  H('g12c', 6, 2021, 'KRAS G12C inhibitors', 'kras', 1.2, { lung: 0.03, bowel: 0.02, hpb: 0.01 });
  H('bite', 6, 2014, 'Bispecific T-cell engagers', 'bispecific', 1.2, { blood: 0.08 });
  H('idhi', 6, 2018, 'IDH inhibitors', 'metabolomics', 0.8, { brain: 0.04, blood: 0.02, hpb: 0.01 });
  H('lupsma', 6, 2022, 'Lutetium-177 PSMA', 'radioligand', 1.5, { prostate: 0.05, other: 0.01 });
  H('t-vec', 6, 2015, 'Talimogene laherparepvec: a virus that kills melanoma', 'oncolytic', 1, { skin: 0.04 }, { trial: 'OPTiM' });
  H('neovax', 6, 2023, 'Personalised mRNA neoantigen vaccines', 'neoantigen', 1.5, { skin: 0.10, hpb: 0.03 }, { trial: 'KEYNOTE-942' });
  H('tils', 6, 2024, 'Lifileucel', 'til', 1.5, { skin: 0.04 });
  // Era 7 (speculative)
  H('armouredcar', 7, 2030, 'Armoured CAR-T for solid tumours', 'armoured', 0.5, { solid: 0.50, uppergi: 0.60, hpb: 0.45, brain: 0.30 }, { spec: true });
  H('panras', 7, 2031, 'Pan-RAS inhibition', 'pan_ras', 0.7, { hpb: 0.60, bowel: 0.40, lung: 0.35 }, { spec: true });
  H('rapidvax', 7, 2033, 'Same-week personalised vaccines', 'rapid_proteomics', 1, { all: 0.55 }, { spec: true });
  H('ropvax', 7, 2031, 'Survivin ROP vaccines', 'rop', 0.8, { lung: 0.08, gyn: 0.08, prostate: 0.06, other: 0.04 }, { spec: true });
  H('flashrt', 7, 2032, 'FLASH radiotherapy', 'flash', 1, { brain: 0.15, child: 0.15, lung: 0.10, other: 0.08 }, { spec: true });
  H('localgel', 7, 2033, 'pH-triggered local chemotherapy', 'hydrogel', 0.8, { uppergi: 0.10, hpb: 0.10, bowel: 0.06, gyn: 0.06 }, { spec: true });
  H('alphaconj', 7, 2033, 'Actinium-225 antibody conjugates', 'alpha_conj', 1, { blood: 0.15, prostate: 0.10, other: 0.06 }, { spec: true });
  H('engov', 7, 2033, 'Engineered oncolytic viruses', 'engov', 1, { skin: 0.06, lung: 0.05, hpb: 0.05, bowel: 0.04, brain: 0.04 }, { spec: true });
  H('carnk', 7, 2031, 'Off-the-shelf CAR-NK cells', 'car_nk', 0.8, { blood: 0.10, child: 0.08, solid: 0.04 }, { spec: true });
  H('invivocar', 7, 2034, 'In vivo CAR-T', 'in_vivo', 1.2, { solid: 0.30, blood: 0.80, child: 0.80 }, { spec: true });
  H('gliomacar', 7, 2035, 'Locoregional CAR-T for glioma', 'bbb', 1.2, { brain: 0.85, child: 0.50 }, { spec: true });
  H('earlydetect', 7, 2036, 'Universal early detection', 'detection', 1.5, { all: 0.50 }, { spec: true });
  H('intercept', 7, 2038, 'Interception in people at risk', 'interception', 2, { all: 0.40 }, { spec: true });

  /* Trial parameters v2. d = true standardised effect size (smaller effects need far larger trials);
     pp = material used per patient enrolled; bio = benefits from biomarker selection (technology with ['bio']). */
  var X = {
    knife: { d: 1.3 }, sweeps: { d: 0.6 }, ether: { d: 1.0 }, caustic: { d: 0.4, pp: { reagents: 0.2 } }, surgery: { d: 1.2 }, gastrectomy: { d: 0.9 }, mastectomy: { d: 1.0 }, coleytox: { d: 0.35, pp: { reagents: 0.5 } },
    xray: { d: 1.0, pp: { tubes: 0.03 } }, oophorectomy: { d: 0.6 }, radium: { d: 0.9, pp: { radium: 0.01 } }, fraction: { d: 0.9, pp: { tubes: 0.02 } },
    smear: { d: 0.35, pp: { sections: 0.3 } }, thoracic: { d: 0.8 }, adt: { d: 0.9 }, mustine: { d: 0.6, pp: { reagents: 3 } },
    antifolate: { d: 0.7, pp: { compounds: 0.03 } }, megavolt: { d: 0.7, pp: { isotopes: 0.004 } }, tobacco: { d: 0.25, pp: { data: 2 } },
    antimet: { d: 0.6, pp: { compounds: 0.03 } }, combochemo: { d: 0.8, pp: { compounds: 0.06 } }, transplant: { d: 0.6, pp: { celllines: 0.1 } },
    platinum: { d: 0.7, pp: { compounds: 0.04 } }, mammo: { d: 0.3, pp: { tubes: 0.003 } }, adjuvantchemo: { d: 0.5, pp: { compounds: 0.03 } },
    tamox: { d: 0.5, pp: { compounds: 0.02 } },
    hbvvax: { d: 0.4, pp: { enzymes: 0.01 } }, eradication: { d: 0.5, pp: { compounds: 0.01 } }, lhrha: { d: 0.6, pp: { compounds: 0.02 } },
    atrato: { d: 0.8, pp: { compounds: 0.02 } }, polypectomy: { d: 0.35 }, cd20: { d: 0.5, pp: { biologics: 0.01 } },
    herceptin: { d: 0.35, pp: { biologics: 0.01 }, bio: true }, riskadapted: { d: 0.45, pp: { compounds: 0.05 } }, taxane: { d: 0.4, pp: { compounds: 0.05 } },
    glivec: { d: 0.6, pp: { compounds: 0.02 }, bio: true }, bev: { d: 0.25, pp: { biologics: 0.01 } }, egfrtki: { d: 0.3, pp: { compounds: 0.02 }, bio: true },
    tmz: { d: 0.3, pp: { compounds: 0.02 } }, hpvvax: { d: 0.4, pp: { biologics: 0.002 } }, provenge: { d: 0.2, pp: { celllines: 0.5 } },
    ctla4: { d: 0.3, pp: { biologics: 0.02 } }, antipd1: { d: 0.45, pp: { biologics: 0.02 } }, lungscreen: { d: 0.2, pp: { compute: 2 } },
    arpis: { d: 0.4, pp: { compounds: 0.02 } }, cart19: { d: 0.8, pp: { doses: 1 } }, btki: { d: 0.5, pp: { compounds: 0.02 } },
    parpi: { d: 0.35, pp: { compounds: 0.02 }, bio: true }, osimertinib: { d: 0.35, pp: { compounds: 0.02 }, bio: true }, cdk: { d: 0.3, pp: { compounds: 0.02 } },
    dmmr: { d: 0.5, pp: { biologics: 0.02 }, bio: true }, adcs: { d: 0.4, pp: { biologics: 0.03 }, bio: true }, g12c: { d: 0.3, pp: { compounds: 0.03 }, bio: true },
    bite: { d: 0.45, pp: { biologics: 0.02 } }, lupsma: { d: 0.35, pp: { isotopes: 0.2 } }, neovax: { d: 0.3, pp: { mrna: 0.05 } }, tils: { d: 0.35, pp: { doses: 0.5 } },
    armouredcar: { d: 0.6, pp: { doses: 1 } }, panras: { d: 0.5, pp: { compounds: 0.05 } }, rapidvax: { d: 0.5, pp: { mrna: 0.05, designs: 0.0005 } },
    invivocar: { d: 0.6, pp: { mrna: 0.05, vectors: 0.01 } }, gliomacar: { d: 0.6, pp: { doses: 1 } }, earlydetect: { d: 0.3, pp: { seq: 0.002 } },
    intercept: { d: 0.35, pp: { mrna: 0.02 } }
  };
  L.forEach(function (h) { var x = X[h.id]; if (x) for (var k in x) h[k] = x[k]; });

  D.THERAPIES = L;
  if (typeof module === 'object' && module.exports) module.exports = L;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
