/* The Long Cure — historical text for eras 6 (Immunity, 2010–2025) and 7 (The Frontier, speculative).
   Era 6 is history: every claim is in docs/sources_d.md. Era 7 states a real, published precedent and then marks the
   rest as the game's projection. Format as in text_e.js. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var X = D.TEXT = D.TEXT || {}; X.tech = X.tech || {}; X.ther = X.ther || {}; X.events = X.events || [];
  function t(id, who, text) { X.tech[id] = { who: who, text: text }; }
  function h(id, text) { X.ther[id] = { text: text }; }
  function ev(era, year, text) { X.events.push({ era: era, year: year, text: String(text).replace(/^\d{3,4}s?: /, '') }); }   // the year is shown beside it

  // ───────── Era 6 · Immunity (2010–2025): technologies
  t("pd1", "Tasuku Honjo, Kyoto, 1992; S. Topalian et al., 2012; pembrolizumab, FDA, 4 September 2014",
    "Honjo’s group found the PD-1 gene in 1992, switched on in dying T cells. In 2012 an antibody blocking it shrank tumours in 28% of 94 melanoma, 27% of 33 kidney and 18% of 76 lung cancer patients; three died of lung toxicity. Nobel Prize, 2018.");
  t("ldct", "National Lung Screening Trial Research Team, 33 US centres, 2011",
    "From 2002, 53,454 people at high risk were randomised to three yearly low-dose CT scans or chest X-rays. CT cut lung cancer deaths by 20%, but 96.4% of its positive results were false alarms, and about 18% of the cancers it found were judged overdiagnosed.");
  t("arpi", "Institute of Cancer Research, 1995; J. de Bono et al.; FDA 28 Apr 2011",
    "Abiraterone, made at the Institute of Cancer Research, blocks the CYP17 enzyme and so androgen synthesis, including outside the testes. In 1,195 men already given docetaxel it lengthened median survival from 10.9 to 14.8 months. Enzalutamide followed in 2012.");
  t("deep_learning", "A. Krizhevsky, I. Sutskever, G. Hinton, Toronto, 2012",
    "A deep convolutional network trained on graphics chips won the 2012 ImageNet contest with a top-5 error of 15.3%, against 26.2% for the runner-up. In 2017 one trained on 129,450 skin images matched 21 dermatologists at telling melanoma from benign moles.");
  t("crispr", "M. Jinek, J. Doudna, E. Charpentier et al., Science, 2012",
    "Cas9, a bacterial enzyme steered by one engineered RNA, was shown to cut DNA at a chosen site; Šikšnys’s group reported similar work. Zhang’s Broad Institute team edited human cells in 2013; the two sides have fought over the patents since. Nobel Prize, 2020.");
  t("car_t", "Carl June, Penn; Stephan Grupp, CHOP; FDA, 30 August 2017",
    "A patient’s own T cells were given a receptor for CD19 and infused back. Of 30 children and adults with relapsed acute lymphoblastic leukaemia, 27 went into complete remission; all had cytokine-release syndrome. Licensed for patients aged up to 25.");
  t("btk", "Ibrutinib, FDA 13 Nov 2013; venetoclax, FDA 11 Apr 2016",
    "Ibrutinib blocks Bruton’s tyrosine kinase in B-cell signalling; 68% of 111 patients with relapsed mantle-cell lymphoma responded. Venetoclax, which blocks the survival protein BCL-2, drew responses in 92 of 116 with relapsed CLL; one died of tumour lysis.");
  t("parp", "P. Fong, J. de Bono et al., 2009; olaparib, FDA 19 Dec 2014",
    "PARP inhibitors kill cells lacking BRCA repair by shutting a second repair route: synthetic lethality. In olaparib’s first trial only BRCA carriers responded. Approved for BRCA-mutated ovarian cancer after three or more chemotherapies: 34% of 137 responded.");
  t("basket", "D. Hyman et al., vemurafenib basket study, 2015; NCI-MATCH",
    "Trials began to enrol by mutation, not organ. Vemurafenib, a melanoma drug, was given to 122 patients with other BRAF V600 cancers: 42% with lung cancer responded, but BRAF proved a target in some cancers, not all. NCI-MATCH sequenced 143 genes to pick drugs.");
  t("signatures", "L. Alexandrov, M. Stratton et al., Sanger Institute, 2013",
    "Each mutational process leaves its own pattern of base changes. From 4,938,362 mutations in 7,042 cancers, over 20 signatures were extracted. Some track age, known mutagens or failed DNA repair; one, from APOBEC enzymes, is common; many are of unknown cause.");
  t("single_cell", "E. Macosko, S. McCarroll; A. Klein, M. Kirschner; Cell, May 2015",
    "Two methods sealed single cells in nanolitre droplets with barcodes, so thousands could be sequenced at once; Drop-seq read 44,808 mouse retinal cells. In 2016 sequencing 4,645 single cells from 19 melanoma patients told cancer, immune and stromal cells apart.");
  t("liquid_biopsy", "Y. M. D. Lo, 1997; C. Bettegowda, L. Diaz et al., Johns Hopkins, 2014",
    "Tumours shed DNA into the blood, as foetuses do into the mother’s. In 640 patients it was found in over 75% with advanced pancreatic, ovarian, colorectal, bladder or breast cancer, but in under half with brain, kidney, prostate or thyroid cancer.");
  t("tki3", "AstraZeneca; J.-C. Soria et al., FLAURA trial, 2018",
    "Osimertinib binds EGFR irreversibly and also blocks the T790M resistance mutation. In 556 untreated patients with EGFR-mutant lung cancer it raised median progression-free survival from 10.2 months on gefitinib or erlotinib to 18.9 months.");
  t("cdk46", "R. Finn, D. Slamon et al., PALOMA-1; FDA, 3 February 2015",
    "Palbociclib blocks CDK4 and CDK6. In 165 women with untreated ER-positive, HER2-negative advanced breast cancer, adding it to letrozole raised median progression-free survival from 10.2 to 20.2 months. In the larger PALOMA-2, survival was not clearly longer.");
  t("agnostic", "Dung Le, Luis Diaz et al., Johns Hopkins, 2015; FDA, 23 May 2017",
    "In 41 patients given pembrolizumab, tumours unable to repair DNA mismatches, with a mean of 1,782 mutations against 73, responded: 4 of 10 bowel cancers and 5 of 7 others, against none of 18 proficient ones. The FDA’s first approval by biomarker, not organ.");
  t("adc", "Daiichi Sankyo, AstraZeneca; trastuzumab deruxtecan, FDA, 20 Dec 2019",
    "The first antibody–drug conjugate, gemtuzumab ozogamicin, was withdrawn in 2010 after early deaths. Trastuzumab deruxtecan links a topoisomerase poison to the HER2 antibody: 112 of 184 heavily treated patients responded. Lung inflammation was fatal in 2.2%.");
  t("biobank", "UK Biobank, recruited 2006–2010; genotypes, Bycroft et al., 2018",
    "About 500,000 Britons aged 40 to 69 gave blood, urine and measurements and were followed through their medical records; genotypes for all were published in 2018. Only 5.5% of those invited took part, and they were healthier, with 12–18% less cancer at 70–74.");
  t("kras", "Kevan Shokat et al., UCSF, 2013; sotorasib (Amgen), FDA, 28 May 2021",
    "KRAS, the commonest activating mutation in cancer, had no drug pocket. Shokat found one below switch II, reached via the G12C cysteine. Sotorasib shrank 37% of 124 lung cancers; against docetaxel, median progression-free survival was 5.6 months against 4.5.");
  t("bispecific", "Amgen; blinatumomab, FDA accelerated approval, 3 December 2014",
    "One antibody construct grips CD19 on leukaemic B cells and CD3 on T cells. In 405 adults with relapsed B-cell leukaemia, median survival was 7.7 months against 4.0 on chemotherapy. Its label warns of cytokine release and neurotoxicity.");
  t("lnp", "Alnylam Pharmaceuticals; patisiran (Onpattro), FDA, 10 August 2018",
    "The first RNA-interference drug, carried to the liver in a lipid nanoparticle. In 225 patients with hereditary amyloid neuropathy the impairment score improved by 6 points on it and worsened by 28 on placebo. Similar particles carried the 2020 mRNA vaccines.");
  t("alphafold", "AlphaFold 2: John Jumper, Demis Hassabis et al., DeepMind, 2020–21; Nobel, 2024",
    "At CASP14 in 2020 AlphaFold 2 scored a median of 92.4 out of 100 and predicted protein structures from sequence with accuracy competitive with experiment in most cases; 200 million followed. It gives one static shape, and its output correlated weakly or not at all with the effects of single mutations.");
  t("mrna_vaccine", "BioNTech and Pfizer; FDA emergency use authorisation, 11 Dec 2020",
    "Nucleoside-modified mRNA in lipid nanoparticles prevented 95% of Covid-19 among 43,548 people: 8 cases against 162. Karikó, whose modification with Drew Weissman made it work, had struggled for funding, been demoted at Pennsylvania, and left for BioNTech in 2013.");
  t("radioligand", "Endocyte and Novartis; VISION trial; Pluvicto, FDA, 23 March 2022",
    "Lutetium-177, bound to a molecule that seeks PSMA on prostate cancer cells, delivers beta radiation once a PET scan has shown the target. In 831 men with castration-resistant disease, median survival rose from 11.3 to 15.3 months; severe side effects rose too.");
  t("immunopeptidomics", "Bassani-Sternberg, Mann, Krackhardt et al., Munich, 2016",
    "Peptides lifted from the HLA molecules of melanoma tissue were read by mass spectrometry, 95,500 in all. Eleven carried the tumour’s own mutations; four of these provoked T cells. Mutated peptides had not been found directly on native tumour tissue before.");
  t("neoantigen", "Moderna and Merck, KEYNOTE-942; BioNTech, Genentech and MSK, 2023",
    "After melanoma surgery a bespoke mRNA vaccine with pembrolizumab left 22% of 107 patients recurred or dead, against 40% of 50 on pembrolizumab alone (p = 0.053), in phase 2. In pancreatic cancer, 8 of 16 vaccinated patients made new tumour-specific T cells.");
  t("til", "Steven Rosenberg, NCI, 1988; lifileucel (Iovance), FDA, 16 Feb 2024",
    "Lymphocytes grown from resected melanomas shrank tumours in 11 of Rosenberg’s first 20 patients. In a Dutch–Danish phase 3 trial of 168 they lengthened median time to progression from 3.1 to 7.2 months. Lifileucel carries a boxed warning of treatment deaths.");
  t("solid_car", "Michelle Monje, Stanford, 2022–24; Changsong Qi et al., China, 2025",
    "GD2 CAR-T more than halved midline gliomas in 4 of 11 young patients; one complete response passed 30 months. In 156 randomised gastric cancers, Claudin18.2 CAR-T raised median progression-free survival from 1.8 to 3.3 months; 95% had cytokine release.");


  // ───────── Era 6 · Immunity: therapies
  h("ctla4", "In 676 patients with previously treated metastatic melanoma, ipilimumab lengthened median survival from 6.4 to 10.0 months; 10–15% had severe immune side effects, and 14 deaths were due to the study drugs.");
  h("antipd1", "Pembrolizumab (Keytruda) was the first anti-PD-1 antibody approved, for melanoma in September 2014; nivolumab followed that December. As first treatment for lung cancer with high PD-L1, pembrolizumab beat chemotherapy in 305 patients: five-year survival 31.9% against 16.3%. Against dacarbazine in 418 untreated patients with melanoma, nivolumab raised one-year survival from 42.1% to 72.9%.");
  h("lungscreen", "In the National Lung Screening Trial of 53,454 people at high risk, three yearly low-dose CT scans cut lung cancer deaths by 20% against chest X-rays; 96.4% of positive scans were false alarms.");
  h("arpis", "In men with castration-resistant prostate cancer after docetaxel, abiraterone lengthened median survival from 10.9 to 14.8 months (1,195 men) and enzalutamide from 13.6 to 18.4 months (1,199 men).");
  h("cart19", "A single infusion put 81% of 75 children and young adults with relapsed B-cell leukaemia into remission; 77% had cytokine release syndrome. BCMA CAR-T later drew responses in 73% of 128 myeloma patients.");
  h("btki", "Ibrutinib beat ofatumumab in 391 patients with relapsed chronic lymphocytic leukaemia (hazard ratio for death 0.43); venetoclax with rituximab left 84.9% free of progression at two years, against 36.3%.");
  h("parpi", "As maintenance after chemotherapy in 391 women with newly diagnosed BRCA-mutated ovarian cancer, olaparib left 60% free of progression at three years, against 27% on placebo.");
  h("osimertinib", "In 556 patients with EGFR-mutant lung cancer, osimertinib lengthened median survival over older inhibitors from 31.8 to 38.6 months; in ALK-positive disease alectinib roughly halved progression against crizotinib.");
  h("cdk", "Added to letrozole in 666 women, palbociclib lengthened progression-free survival from 14.5 to 24.8 months but not overall survival; ribociclib did extend survival, to a median 63.9 against 51.4 months.");
  h("dmmr", "Pembrolizumab shrank tumours in 4 of 10 patients with mismatch-repair-deficient bowel cancer and none of 18 without; in May 2017 it became the first US approval defined by a tumour marker, not site.");
  h("adcs", "In HER2-low breast cancer, where older HER2 drugs failed, trastuzumab deruxtecan lengthened median survival from 16.8 to 23.4 months against chemotherapy (557 patients); 12.1% had lung inflammation, occasionally fatal.");
  h("g12c", "Sotorasib shrank tumours in 37.1% of 124 patients with KRAS G12C lung cancer, but against docetaxel delayed progression only from 4.5 to 5.6 months, and in 2023 the FDA declined to grant full approval.");
  h("bite", "Blinatumomab, which tethers T cells to CD19 on leukaemia cells, lengthened median survival from 4.0 to 7.7 months against chemotherapy in 405 adults with relapsed or refractory B-cell leukaemia.");
  h("lupsma", "In 831 men with heavily treated PSMA-positive prostate cancer, the radioligand added to standard care lengthened median survival from 11.3 to 15.3 months in the VISION trial.");
  h("neovax", "Added to pembrolizumab after melanoma surgery in a phase 2b trial of 157 patients, mRNA-4157 cut recurrence or death from 40% to 22% (p = 0.053). It was not approved by 2025; a phase 3 trial began in 2023.");
  h("tils", "Grown from each patient’s own tumour, lifileucel shrank melanoma in 31.5% of 73 patients after anti-PD-1 treatment; US accelerated approval came in February 2024, with a boxed warning of fatal complications.");

  // ───────── Era 6 · Immunity: world news
  ev(6, 2013, "2013: The actress Angelina Jolie writes that she carries a BRCA1 mutation and has had both breasts removed. Referrals to UK family-history clinics in June and July are nearly 2.5 times those of a year before, and appropriate.");
  ev(6, 2014, "2014: Thyroid cancer diagnoses in South Korea, where ultrasound screening had become common, are reported to have risen fifteen-fold in two decades while deaths from it did not change: a national case of overdiagnosis.");
  ev(6, 2015, "2015: The International Agency for Research on Cancer classes processed meat as carcinogenic (Group 1) and red meat as probably so. Each daily 50 g of processed meat is estimated to raise the risk of bowel cancer by 18%.");
  ev(6, 2016, "2016: In his State of the Union address on 12 January, President Obama asks Vice-President Biden to lead a national Cancer Moonshot. In December Congress authorises $1.8 billion over seven years in the 21st Century Cures Act.");
  ev(6, 2020, "2020: From March, England’s response to Covid-19 suspends cancer screening and defers routine diagnosis. Modellers estimate the delays will cause 3,291 to 3,621 extra deaths from breast, bowel, lung and oesophageal cancer in five years.");
  ev(6, 2020, "2020: On 17 November the World Health Organization launches a strategy to eliminate cervical cancer, below 4 cases per 100,000 women a year. Targets for 2030: 90% of girls vaccinated, 70% of women screened, 90% treated.");
  ev(6, 2021, "2021: In England, cervical cancer rates are 87% lower among young women offered the HPV vaccine at 12 or 13 than in unvaccinated cohorts: about 448 fewer cancers than expected by mid-2019.");
  ev(6, 2024, "2024: The International Agency for Research on Cancer estimates close to 20 million new cancers and 9.7 million cancer deaths worldwide in 2022. Lung cancer is the commonest and deadliest. It predicts 35 million cases by 2050.");

  // ───────── Era 7 · The Frontier (speculative): technologies
  t("platform_trials", "Projected; builds on I-SPY 2, 2010, STAMPEDE, 2005, and RECOVERY, 2020",
    "Platform trials exist: I-SPY 2, still recruiting, adds and drops breast cancer drugs by adaptive randomisation; STAMPEDE tested arm after arm in prostate cancer; RECOVERY found dexamethasone for Covid-19. Projected here: every patient offered a place in one.");
  t("ai_design", "Projected; builds on RFdiffusion, 2023, and the 2024 Nobel Prize",
    "RFdiffusion (Watson, Baker and colleagues, 2023) generates new protein backbones and binders to order. Baker shared the 2024 Nobel Prize in Chemistry with Hassabis and Jumper. Projected here: binders designed against any tumour target as a matter of routine.");
  t("armoured", "Projected; builds on IL-18-secreting CD19 CAR-T cells, NEJM, 2025",
    "An armoured CAR-T cell also secretes a cytokine. In a phase 1 study, CD19 CAR-T cells secreting IL-18 were given to 21 lymphoma patients whose earlier CAR-T had failed: 81% responded, 52% completely. Projected here: armour that works in solid tumours.");
  t("atlas", "Projected; builds on the Human Tumor Atlas Network, NCI, 2018",
    "The NCI’s Human Tumor Atlas Network set out in 2018 to map tumours cell by cell, in three dimensions and over time, from first lesion to metastasis and resistance. Projected here: such an atlas kept for each patient and updated as the tumour changes.");
  t("allogeneic", "Projected; builds on base-edited CAR7 T cells, London, NEJM, 2025",
    "Donor T cells base-edited at three genes, to spare the patient, each other and antibody treatment, were given to 11 patients with relapsed T-cell leukaemia; all were in remission at day 28 (phase 1). Projected here: such cells banked and given off the shelf.");
  t("pan_ras", "Projected; builds on daraxonrasib, FDA approval, August 2026",
    "Daraxonrasib inhibits active RAS, mutant or normal. In 500 patients with previously treated metastatic pancreatic cancer, median survival was 13.2 months against 6.7 on chemotherapy; FDA approval, 2026. Projected here: RAS inhibition used early and widely.");
  t("rapid_proteomics", "Projected; builds on melanoma immunopeptidomics, 2016",
    "Mass spectrometry can read the peptides a tumour displays on its HLA molecules: in 2016 it found 95,500 in melanoma samples, among them mutant ones that T cells recognised. Projected here: reading a tumour’s displayed antigens in an hour, at the bedside.");
  t("in_vivo", "Projected; builds on in vivo BCMA CAR-T in myeloma, Lancet, 2025",
    "In 2025 one infusion of a lentiviral vector made CAR-T cells inside four patients with myeloma, with no cell manufacture or lymphodepleting chemotherapy; all responded. Projected here: cells made in the body that last.");
  t("bbb", "Projected; builds on GD2 CAR-T cells for diffuse midline glioma, 2024",
    "In a Stanford phase 1 trial, GD2 CAR-T cells given into a vein and then the brain’s ventricles more than halved diffuse midline gliomas in 4 of 11 patients; one complete response passed 30 months. Projected here: cells that reliably reach brain tumours.");
  t("detection", "Projected; builds on the NHS-Galleri trial, NEJM, 2026",
    "In NHS-Galleri, 142,250 people aged 50 to 77 in England were randomised to a yearly blood test for cancer DNA or to stored blood. After three rounds, stage III–IV cancers were not reduced (rate ratio 1.03). Projected here: a test that finds it early enough.");
  t("interception", "Projected; builds on CAPP2, aspirin in Lynch syndrome, 1999–2020",
    "In CAPP2, 861 people with Lynch syndrome were randomised to 600 mg aspirin daily or placebo; over about ten years 9% against 13% developed bowel cancer (hazard ratio 0.65). Projected here: lesions found by testing and treated before they become cancer.");
  t("cure", "Projected; builds on UK ten-year survival: 1 in 4 (1970s), 2 in 4 now",
    "In the 1970s one in four people in Britain diagnosed with cancer survived it for ten years; now two in four do. In this game’s projected 2040 cancer has not vanished, but it has become a disease that people survive.");

  // ───────── Era 7 · The Frontier (speculative): therapies
  h("armouredcar", "GPC3 CAR-T cells that also make IL-15 gave responses in a third of patients with solid cancers; unarmoured cells gave none (phase 1, Nature, 2025). Projected here: armoured CAR-T as standard care for solid tumours.");
  h("panras", "Daraxonrasib was approved by the FDA in August 2026 for previously treated pancreatic cancer, having roughly doubled median survival. Projected here: pan-RAS drugs used first-line and across RAS-driven cancers.");
  h("rapidvax", "With pembrolizumab, the personalised mRNA vaccine intismeran autogene cut melanoma recurrence (hazard ratio 0.51 at five years, phase 2b); phase 3 is running. Projected here: vaccines made within a week, for any tumour.");
  h("invivocar", "In a 2026 phase 1 trial of the in vivo CAR-T vector ESO-T01 in myeloma, four of five patients responded, three in stringent complete remission; the trial stopped early. Projected here: one infusion, lasting remission.");
  h("gliomacar", "CAR-T cells infused into a resection cavity and then the ventricles made one patient’s glioblastoma regress for 7.5 months (2016); GD2 CAR-T has since shrunk diffuse midline gliomas. Projected here: lasting control.");
  h("earlydetect", "Multi-cancer blood tests remain unproven: the NHS-Galleri trial found no fall in stage III–IV cancers after three yearly rounds (NEJM, 2026). Projected here: a test that finds cancer early enough to change outcomes.");
  h("intercept", "Daily aspirin reduced bowel cancer in people with Lynch syndrome in the CAPP2 trial (hazard ratio 0.65 over about ten years). Projected here: routine interception for everyone at high inherited or measured risk.");

  // New Frontier entries (2026): each states its real precedent, then the projection.
  t("spatial", "B. Bodenmiller, Zurich, 2014; G. Nolan, Stanford, 2018; M. Mann, Martinsried, 2022",
    "Antibodies tagged with metal isotopes and read by mass cytometry put 32 proteins on one tissue section at once (imaging mass cytometry, 2014); CODEX cycled DNA-barcoded antibodies to reach more. In 2022 deep visual proteomics cut single cells from a section by laser, chosen by AI, and weighed their proteomes.");
  t("rop", "Projected; builds on OVM-200, Oxford Vacmedix, EClinicalMedicine, 2025",
    "Overlapping peptides spanning a whole tumour antigen, joined by linkers that the enzyme cathepsin S cuts, are made as one recombinant protein. The survivin vaccine OVM-200 was safe in its first 12 patients, with lung, ovarian or prostate cancer; in six the disease stopped growing. Projected here: one vaccine covering every epitope of an antigen, whatever the patient\u2019s tissue type.");
  t("flash", "Projected; builds on FAST-01, proton FLASH, Cincinnati, 2022",
    "Radiation given in a fraction of a second, at 40 Gy a second or more, spared normal tissue in mice (Favaudon, Institut Curie, 2014). A man with skin lymphoma was the first patient, in Lausanne in 2019; in FAST-01, single FLASH proton doses relieved the pain of bone metastases in ten patients about as well as standard treatment. Projected here: doses that once did too much harm.");
  t("hydrogel", "Projected; builds on pH-responsive injectable hydrogels in mice, 2015\u20132025",
    "Tumours are slightly acid, about pH 6.5 against 7.4 in healthy tissue. Gels that hold a drug at normal pH and release it in acid, injected beside a tumour, have shrunk tumours in mice with less harm elsewhere; none has yet been tested in people. Projected here: chemotherapy that stays where it is put.");
  t("sc_proteomics", "Projected; builds on SCoPE-MS, Northeastern University, 2018, and single-cell deep visual proteomics, 2023",
    "SCoPE-MS weighed the peptides of single cells by mass spectrometry, with a carrier proteome to lift faint signals: 767 proteins across 24 cells. Within five years the count per cell had reached the thousands. Projected here: every protein in every cell of a biopsy, counted.");
  h("ropvax", "Projected. A recombinant overlapping-peptide vaccine against survivin, a protein most tumours make and most healthy adult tissues do not. In the first trial the immune response was strongest at the highest dose, 2,000 \u00b5g.");
  h("flashrt", "Projected. In mice, FLASH spared the lung, gut, skin and brain at doses that killed tumours equally; the reason is still argued over. Children, whose growing tissues are hurt most by radiation, stand to gain most.");
  h("localgel", "Projected. A gel injected at surgery or through a scope, releasing chemotherapy as the tumour bed turns acid, for cancers of the gullet, stomach, pancreas, bowel and pelvis that recur where they began.");
  t("metabolomics", "L. Dang et al., Agios, Nature, 2009; ivosidenib, FDA, 20 July 2018",
    "Measuring every small molecule in a sample showed that tumours with a mutant IDH1 gene make 2-hydroxyglutarate, which healthy cells barely make. It jams the enzymes that keep DNA and histones properly marked, so the cells never finish maturing: an oncometabolite.");
  h("idhi", "Ivosidenib, which blocks mutant IDH1, was approved for acute myeloid leukaemia in 2018 and bile-duct cancer in 2021. Vorasidenib, which reaches the brain, followed in August 2024 for grade 2 IDH-mutant gliomas, after a trial of 331 patients.");
  t("alpha_conj", "Projected; builds on actinium-225 lintuzumab in leukaemia, phase 1, 2018\u20132025",
    "Actinium-225 gives off alpha particles, which travel only a few cells and break both strands of DNA. Joined to an antibody against CD33, it was tolerable in the first 18 patients with relapsed leukaemia; with salvage chemotherapy, 21 patients lived a median 12 months. Projected here: an alpha emitter delivered to any tumour an antibody can find.");
  h("alphaconj", "Projected. The emitters are scarce: actinium-225 is made from ageing stocks of thorium and in a few accelerators, and supply, not chemistry, has limited its trials.");
  h("folfirinox", "Four drugs against gemcitabine alone in 342 patients with metastatic pancreatic cancer (PRODIGE 4/ACCORD 11): median survival rose from 6.8 to 11.1 months, with severe neutropenia in 45.7%.");
  h("cross", "In the CROSS trial of 366 patients, five weeks of carboplatin, paclitaxel and radiotherapy before surgery for oesophageal cancer doubled median survival, from 24.0 to 49.4 months.");
  h("cleopatra", "Adding pertuzumab to trastuzumab and docetaxel in 808 women with HER2-positive metastatic breast cancer raised median survival from 40.8 to 56.5 months.");
  h("nivoipi", "In CheckMate 067, ten years on, 52% of patients with advanced melanoma given both checkpoint antibodies had not died of melanoma, against 23% given ipilimumab alone; median survival was 71.9 months.");
  h("stampede", "STAMPEDE added arms to one running trial instead of starting new ones. In 2,962 men starting hormone therapy for prostate cancer, adding docetaxel raised median survival from 71 to 81 months.");
  h("pacific", "In 713 patients with stage III lung cancer that chemoradiotherapy had held in check, a year of durvalumab raised median progression-free survival from 5.6 to 16.8 months.");
  h("kn189", "Pembrolizumab added to platinum and pemetrexed for untreated non-squamous lung cancer, in 616 patients, cut the risk of death by half (hazard ratio 0.49) in the first report.");
  h("bispec2", "One arm of the antibody holds a T cell, the other a cancer cell. Teclistamab, against BCMA, was approved in October 2022 after 62% of 110 heavily treated patients with myeloma responded. Tarlatamab, against DLL3, followed in May 2024 for small-cell lung cancer; in a randomised trial it raised median survival from 8.3 to 13.6 months.");
  t("car_nk", "Projected; builds on cord-blood CD19 CAR-NK cells, MD Anderson, NEJM, 2020",
    "Natural killer cells from donated cord blood, given a CD19 receptor and a gene for IL-15, were infused into 11 patients with relapsed lymphoma or leukaemia: 8 responded, 7 completely, with no cytokine release syndrome, neurotoxicity or graft-versus-host disease. Unlike T cells, one donor\u2019s NK cells can treat many patients. Projected here: CAR-NK cells kept frozen and given the day they are needed.");
  h("carnk", "Projected. Natural killer cells do not need to match the patient\u2019s tissue type, so one batch made from a single cord blood could treat dozens; the question is whether they last long enough in the body to keep a cancer away.");
  h("tebentafusp", "A bispecific of a new kind: one end is an engineered T-cell receptor that finds gp100, a melanoma protein shown on HLA-A*02:01, and the other recruits T cells. In 378 patients with metastatic melanoma of the eye, one-year survival was 73% against 59% (hazard ratio 0.51). Approved January 2022, for patients with that tissue type.");
  t("oncolytic", "Talimogene laherparepvec (T-VEC), FDA, 27 October 2015",
    "Viruses that kill tumour cells and spare healthy ones were tried for decades, and some regressions were reported. In 2015 a herpes simplex virus, engineered to lack a gene needed in normal cells and to make GM-CSF, became the first oncolytic virus approved in the US, for melanoma recurring after surgery: 16.3% of patients had a durable response against 2.1% on GM-CSF alone.");
  h("t-vec", "Talimogene laherparepvec is injected directly into melanomas, where it replicates and bursts the cancer cells, releasing antigens that the immune system then sees. It was approved for melanoma that returned after surgery, in the phase III OPTiM trial of 436 patients, where 16.3% of patients had a durable response against 2.1%. Its effect on survival was not significant.");
  t("engov", "Projected; builds on T-VEC, 2015, and the oncolytic viruses approved since in Japan and China",
    "A virus is a machine for making copies of itself, and copies can be given new instructions. Engineered oncolytic viruses carry genes for an immune signal, a tumour antigen or a drug, and are designed to replicate only in cells where the pathway is broken. Projected here: a virus made to order for each tumour, which replicates in it and nowhere else, and teaches the immune system what it has killed.");
  h("engov", "Projected. The virus is injected into the tumour or the vessels feeding it, multiplies there, and turns the tumour into the vaccine. The only one-shot treatment that makes an immune response to a solid cancer in the place it is needed.");
  if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
