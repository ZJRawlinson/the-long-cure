/* The Long Cure — historical text, eras 5. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var X = D.TEXT = D.TEXT || {}; X.tech = X.tech || {}; X.ther = X.ther || {}; X.events = X.events || [];
  function t(id, who, text) { X.tech[id] = { who: who, text: text }; }
  function h(id, text) { X.ther[id] = { text: text }; }
  function ev(era, year, text) { X.events.push({ era: era, year: year, text: String(text).replace(/^\d{3,4}s?: /, '') }); }   // the year is shown beside it

  // ───────── Era 5 · Targets (1980–2010): technologies
  t("hbv", "Baruch Blumberg; Maurice Hilleman, Merck; licensed 1981",
    "Blumberg’s Australia antigen of 1965 proved to be the surface protein of the hepatitis B virus. Hilleman purified it from the plasma of carriers as Heptavax-B, the first hepatitis B vaccine licensed in the United States. A yeast-made one came in 1986.");
  t("hpylori", "Barry Marshall and Robin Warren, Royal Perth Hospital, 1982",
    "Curved bacteria that Warren had seen in stomach biopsies grew only when culture plates were left in the incubator over Easter 1982. Of 100 patients biopsied, 58 carried them. Marshall later drank a culture and developed gastritis. Nobel Prize, 2005.");
  t("hpv", "Harald zur Hausen, M. Dürst, L. Gissmann, M. Boshart, 1983–84",
    "HPV16 DNA, cloned from one cervical cancer, was found in 11 of 18 such tumours from German patients. HPV18 followed in 1984 and turned up in HeLa cells too. The two types are present in about 70% of cervical cancers worldwide. Nobel Prize, 2008.");
  t("pcr", "Kary Mullis, Cetus Corporation, Emeryville, California, 1983",
    "Mullis conceived of copying a chosen DNA segment between two primers, cycle after cycle; Cetus colleagues shared in its development. The first paper (1985) amplified a β-globin sequence 220,000-fold. Heat-stable Taq polymerase came in 1988. Nobel Prize, 1993.");
  t("gcp", "International Conference on Harmonisation (ICH), 1 May 1996",
    "Guideline E6 set a single ethical and scientific standard for designing, conducting, recording and reporting trials in human subjects, so that regulators in the European Union, Japan and the United States could accept one another’s clinical data.");
  t("lhrh", "Leuprolide Study Group, 1984; FDA approval, 9 April 1985",
    "In 199 men with metastatic prostate cancer daily leuprolide suppressed testosterone as well as the oestrogen DES did, with less painful breast swelling, nausea and oedema. From 1986 a prostate-specific antigen blood test was approved to follow the disease.");
  t("ctu", "Richard Doll and Richard Peto, Oxford, 1975; EBCTCG, 1985",
    "Standing units of statisticians began to run and pool trials. Oxford’s Clinical Trial Service Unit convened the breast cancer trialists in 1985; by 1992 they had pooled 133 randomised trials in 75,000 women and shown that tamoxifen cut annual deaths by 17%.");
  t("rb", "S. Friend, T. Dryja, R. Weinberg, 1986; B. Vogelstein, 1989",
    "A gene on 13q14, at least 70 kb long, was found deleted or silent in retinoblastomas and osteosarcomas, as two-hit theory required. In 1989 p53, long classed as an oncogene, proved a suppressor too: colon cancers had lost one copy and mutated the other.");
  t("humanised", "Morrison et al.; Boulianne et al., 1984; Jones, Winter et al., 1986",
    "Mouse antibody variable regions were joined to human constant regions in 1984, making chimeric antibodies. In 1986 just the mouse antigen-binding loops were grafted into a human antibody, and it still bound. Rituximab is chimeric; trastuzumab is humanised.");
  t("her2", "Dennis Slamon, Axel Ullrich, William McGuire et al., 1987",
    "In 189 primary breast cancers the HER-2/neu gene was amplified, from 2-fold to more than 20-fold, in 30%. Amplification predicted earlier relapse and shorter survival, and in node-positive disease it outweighed most prognostic factors then in use.");
  t("atra", "Huang Meng-er, Wang Zhen-yi et al., Shanghai, 1988",
    "All-trans retinoic acid, which makes leukaemic cells mature, not die, put 23 of 24 patients with acute promyelocytic leukaemia into complete remission alone, the last with added cytarabine. Eight soon relapsed; arsenic trioxide later rescued such cases.");
  t("hts_tech", "Michael Boyd, US National Cancer Institute, April 1990",
    "The NCI retired its mouse leukaemia screen in favour of 60 human tumour cell lines in eight disease panels (breast and prostate were added later), grown in 96-well plates and read with a protein dye. A compound’s pattern of activity across the panel proved to be a fingerprint of how it works.");
  t("car_concept", "Gideon Gross, Tova Waks, Zelig Eshhar, Weizmann Institute, 1989",
    "Antibody variable regions were spliced onto the constant regions of the T-cell receptor. T cells given the chimera killed cells carrying the hapten TNP with no need for MHC matching. Kuwana, Kurosawa and colleagues had reported a similar chimera in 1987.");
  t("brca", "M.-C. King, Berkeley, 1990; M. Skolnick, Utah, 1994; M. Stratton, 1995",
    "Linkage in 23 families with 146 cases placed a gene for early-onset breast cancer on chromosome 17q21. BRCA1 was cloned in 1994 and BRCA2, on 13q, in 1995. Myriad Genetics patented both; in 2013 the US Supreme Court ruled that natural DNA cannot be patented.");
  t("colonoscopy", "B. Vogelstein, E. Fearon, 1988–90; National Polyp Study, 1993",
    "Mutations were tracked as bowel adenomas became cancers: ras in 9% of small adenomas and 58% of large ones, with losses on chromosomes 5, 17 and 18. In 1,418 patients whose adenomas were removed by colonoscope, cancers were 76 to 90% fewer than expected.");
  t("checkpoints_found", "Tasuku Honjo, Kyoto, 1992; James Allison, Berkeley, 1996",
    "Honjo’s group cloned PD-1 from cells undergoing programmed death; mice lacking it developed lupus-like disease, showing it to be a brake on immunity. Allison’s group found that an antibody blocking another brake, CTLA-4, made mice reject established tumours.");
  t("microarray_tech", "Mark Schena, Patrick Brown et al., Stanford, 1995",
    "cDNAs printed by robot on glass and probed in two fluorescent colours measured 45 Arabidopsis genes at once. In 1999 expression patterns alone told myeloid from lymphoblastic leukaemia; in 2000, 8,102 genes sorted 65 breast tumour samples into subtypes.");
  t("survivin", "Ambrosini, Adida & Altieri, Yale, Nature Medicine, 1997",
    "Found by screening a genomic library with an EPR-1 probe: a 142-residue inhibitor of apoptosis with one BIR domain, present in foetal tissue and the common cancers but undetectable in differentiated adult tissue. In 1998 it was found on the mitotic spindle.");
  t("rituximab", "IDEC Pharmaceuticals, San Diego; FDA approval, 26 November 1997",
    "A chimeric antibody, mouse variable regions on human IgG1, aimed at CD20 on B cells: the first monoclonal antibody approved to treat cancer. In the pivotal trial 48% of 166 patients with relapsed low-grade lymphoma responded to four weekly infusions.");
  t("trastuzumab", "Genentech; D. Slamon et al.; FDA approval, 25 September 1998",
    "Mouse antibody 4D5 was humanised in 1992. Added to chemotherapy in 469 women with HER2-positive metastatic breast cancer it raised median survival from 20.3 to 25.1 months; with an anthracycline, 27% had cardiac dysfunction. It was licensed with its test.");
  t("protocols", "H. Riehm, M. Schrappe (BFM); C.-H. Pui (St Jude), 1983–2009",
    "Children with lymphoblastic leukaemia were graded by response to a week of prednisone and later by residual disease, which PCR could detect at one cell in 10,000; treatment was matched to risk. St Jude then omitted cranial irradiation: 5-year survival 93.5%.");
  t("taxanes", "M. Wani, M. Wall, 1971; FDA approval, 1992; ATAC trial, 2002",
    "Paclitaxel, from Pacific yew bark, shrank 30% of drug-resistant ovarian cancers and was approved in 1992. Anastrozole, an aromatase inhibitor, then bettered tamoxifen in a trial of 9,366 postmenopausal women: 89.4% against 87.4% disease-free at 3 years.");
  t("hallmarks", "Douglas Hanahan and Robert Weinberg, Cell, January 2000",
    "A review reduced cancer to six acquired capabilities: sustained growth signalling, evasion of growth suppressors, resistance to cell death, replicative immortality, angiogenesis, invasion and metastasis. A 2011 sequel added two more and two enabling traits.");
  t("hgp", "International consortium and Celera Genomics, 2001–2003",
    "Drafts appeared in February 2001, the public consortium’s in Nature and Celera’s in Science. The public project was declared complete in April 2003 at $2.7 billion. The finished sequence held 20,000 to 25,000 genes; the drafts had suggested 30,000 to 40,000.");
  t("imatinib", "Brian Druker, Portland; Nicholas Lydon; FDA approval, 10 May 2001",
    "An oral drug that blocks the BCR-ABL kinase made by the Philadelphia chromosome. In the phase I trial 53 of 54 patients with chronic myeloid leukaemia given 300 mg a day or more had complete haematological responses. FDA review took two and a half months.");
  t("angiogenesis", "Judah Folkman, 1971; Napoleone Ferrara, Genentech; FDA, 2004",
    "Folkman argued that tumours could be treated through their blood supply. Ferrara’s group cloned the growth factor VEGF in 1989; bevacizumab, the antibody against it, raised median survival in 813 patients with metastatic bowel cancer from 15.6 to 20.3 months.");
  t("egfr", "Lynch, Haber et al.; Paez, Meyerson et al.; Pao, Varmus et al., 2004",
    "Three groups sequenced EGFR in lung cancers that had shrunk on gefitinib. In one series eight of nine responders carried mutations in the kinase domain and none of seven non-responders. The mutations were commonest in never-smokers and in tumours from Japan.");
  t("modified_mrna", "Katalin Karikó and Drew Weissman, University of Pennsylvania, 2005",
    "Synthetic RNA provokes inflammation through Toll-like receptors 3, 7 and 8. Building in modified nucleosides such as pseudouridine abolished the signal. Nature rejected the paper and Immunity published it. Nobel Prize, 2023.");
  t("synthetic_lethality", "Farmer, Ashworth (London); Bryant, Helleday (Sheffield), 2005",
    "Two papers in one issue of Nature showed that cells lacking BRCA1 or BRCA2, which cannot mend DNA by homologous recombination, die when the repair enzyme PARP is also blocked; cells with one working copy survive. The tumour’s own defect becomes the target.");
  t("stupp", "Roger Stupp, EORTC and NCIC trial groups, 85 centres, 2005",
    "In 573 patients with newly diagnosed glioblastoma, adding temozolomide to radiotherapy raised median survival from 12.1 to 14.6 months and two-year survival from 10.4% to 26.5%. The benefit lay mainly in the 45% of tested tumours with a silenced MGMT repair gene.");
  t("ngs", "454 Life Sciences, 2005; Solexa (Cambridge spin-out), 2006",
    "The 454 machine read 25 million bases in four hours and assembled a bacterial genome from one run. Solexa’s Genome Analyzer read a billion bases per run in 2006; Illumina bought the company in 2007. James Watson’s genome took two months, in 2007.");
  t("hpv_vaccine", "Jian Zhou and Ian Frazer, Brisbane, 1991; Gardasil, FDA, 2006",
    "The coat proteins of HPV16, expressed from two genes in cultured cells, formed 40-nm shells. In 1992 Lowy and Schiller at the NCI showed that shells of L1 alone raise neutralising antibodies. US patent priority, contested until 2007, went to Frazer and Zhou.");
  t("tcga", "US National Cancer Institute and NHGRI, 2006–2018",
    "Announced in December 2005 as a three-year, $100 million pilot on glioblastoma, ovarian and lung cancer. The first report (2008) covered 206 glioblastomas. By 2018 it had profiled tumours from 11,000 patients in 33 cancer types: 2.5 petabytes of open data.");
  t("sipuleucel", "Dendreon, Seattle; IMPACT trial; FDA approval, 29 April 2010",
    "A patient’s own blood cells are incubated with a prostate antigen fused to GM-CSF and reinfused, three times. In 512 men with advanced disease median survival was 25.8 months against 21.7 on placebo; time to progression did not change. A course cost $93,000.");
  t("checkpoint", "F. Stephen Hodi et al., 2010; ipilimumab, FDA, 25 March 2011",
    "An antibody against CTLA-4 lengthened median survival in 676 patients with advanced melanoma from 6.4 to 10.0 months, the first treatment shown to prolong life in that disease. Fourteen deaths were attributed to the study drugs, seven of them immune-related.");

  // ───────── Era 5: therapies
  h("hbvvax", "After Taiwan’s national programme began in July 1984, liver cancer in children aged 6 to 14 fell from 0.70 to 0.36 per 100,000 a year within a decade.");
  h("eradication", "In randomised trials among 6,497 infected but healthy adults, a course of antibiotics cut later stomach cancers by a third: 51 cases against 76.");
  h("lhrha", "Added to radiotherapy for locally advanced prostate cancer in a randomised trial of 415 men, the LHRH agonist goserelin raised five-year survival from 62% to 79%.");
  h("atrato", "Given together without chemotherapy, the two drugs left 97% of patients with lower-risk acute promyelocytic leukaemia alive and event-free at two years, against 86% on retinoic acid with chemotherapy.");
  h("polypectomy", "Among 2,602 patients whose adenomas were removed, deaths from colorectal cancer over a median of 15.8 years were 53% fewer than expected: 12 against 25.4.");
  h("cd20", "Added to CHOP chemotherapy in 399 patients aged 60 to 80 with diffuse large-B-cell lymphoma, it raised complete responses from 63% to 76% and cut the risk of death by about a third.");
  h("herceptin", "Added for a year to chemotherapy after surgery for HER2-positive breast cancer, it halved recurrences (hazard ratio 0.48) in two American trials reported together in 2005.");
  h("riskadapted", "Among 21,626 children and young people treated for acute lymphoblastic leukaemia in US cooperative trials, five-year survival rose from 83.7% in 1990–94 to 90.4% in 2000–05.");
  h("taxane", "Paclitaxel with cisplatin lengthened median survival in advanced ovarian cancer from 24 to 38 months in a randomised trial of 410 women; anastrozole edged out tamoxifen after breast surgery.");
  h("glivec", "Of 553 newly diagnosed patients with chronic myeloid leukaemia started on it in the IRIS trial, an estimated 89% were alive at five years and 83% at ten.");
  h("bev", "It added about five months to median survival in metastatic bowel cancer (20.3 against 15.6); its accelerated approval for breast cancer was revoked in 2011 as not shown safe and effective.");
  h("egfrtki", "In East Asian patients whose tumours carried an EGFR mutation, gefitinib halved the risk of progression against chemotherapy (hazard ratio 0.48); without the mutation it did worse (2.85).");
  h("tmz", "Five years on, 9.8% of glioblastoma patients given the drug with radiotherapy were alive, against 1.9% of those given radiotherapy alone.");
  h("hpvvax", "In a Swedish registry study of 1.67 million girls and women, invasive cervical cancer was 88% less frequent among those vaccinated before the age of 17.");
  h("provenge", "It lengthened median survival by 4.1 months in 512 men without delaying progression, cost $93,000 a course, and its maker filed for bankruptcy in 2014.");

  // ───────── Era 5: world news
  ev(5, 1981, "1981: The US Centers for Disease Control reports Kaposi’s sarcoma, a rare cancer, in 26 homosexual men in New York and California, eight of whom have died. It is among the first signs of the epidemic later named AIDS.");
  ev(5, 1986, "1986: The Chernobyl reactor accident of 26 April spreads radioactive iodine. By 2005 more than 6,000 thyroid cancers had been diagnosed in people exposed as children in Belarus, Ukraine and Russia; 15 had died.");
  ev(5, 1989, "1989: Qui-Lim Choo, George Kuo and Michael Houghton at Chiron clone the virus behind non-A, non-B hepatitis, a cause of liver cancer. It is named hepatitis C. Houghton shares the 2020 Nobel Prize; Choo and Kuo are not included.");
  ev(5, 1991, "1991: The cancer death rate in the United States peaks at 215.1 per 100,000 and begins a decline that has continued since, owing mostly to less smoking, with earlier detection and better treatment.");
  ev(5, 1994, "1994: Yuan Chang and Patrick Moore at Columbia find DNA of an unknown herpesvirus in more than 90% of Kaposi’s sarcoma tissue from patients with AIDS. A cancer first reported as a cluster in 1981 has a viral cause.");
  ev(5, 1999, "1999: Jesse Gelsinger, 18, dies on 17 September, four days after an adenoviral gene-therapy infusion in a safety trial in Philadelphia. Regulators find the consent form omitted monkey deaths seen in earlier animal studies.");
  ev(5, 2000, "2000: Auditors in Johannesburg find that Werner Bezwoda’s results favouring high-dose chemotherapy with stem-cell rescue for breast cancer do not match his records. He admits misconduct. Randomised trials show no survival gain.");
  ev(5, 2002, "2002: The Women’s Health Initiative stops its trial of oestrogen plus progestin in 16,608 postmenopausal women after 5.2 years: invasive breast cancer was 26% more frequent on the hormones and overall harms exceeded benefits.");

  t("radioimmuno", "Yttrium-90 ibritumomab tiuxetan (Zevalin), FDA, 19 February 2002",
    "An antibody against CD20 carried a radioactive atom to lymphoma cells, irradiating them and their neighbours. The first radiolabelled antibody approved for cancer, it made 80% of relapsed lymphomas respond, against 56% with rituximab alone.");
  h("rit", "Few patients ever received it: each dose needed a haematologist and a nuclear-medicine department to work together, and its rival, iodine-131 tositumomab, was withdrawn in 2014 for want of use.");
  h("tmerect", "Heald\u2019s total mesorectal excision removes the rectum in its intact envelope of fat. In the Dutch TME trial of 1,861 patients, a week of radiotherapy before it cut local recurrence at two years from 8.2% to 2.4%, though survival was no different.");
  h("magic", "In 503 patients with operable stomach or lower oesophageal cancer, three cycles of ECF chemotherapy before surgery and three after raised five-year survival from 23% to 36%.");
  h("psascreen", "In ERSPC, 162,243 men aged 55 to 69 in seven countries, PSA screening cut deaths from prostate cancer by a fifth, at the price of much overdiagnosis: 1,410 men screened and 48 treated for each death prevented in nine years.");
  t("htlv", "Bernard Poiesz, Robert Gallo et al., National Cancer Institute, PNAS, 1980",
    "From a lymphocyte culture of a patient with a rare cutaneous T-cell lymphoma, the team isolated a retrovirus of the type that causes leukaemia in mice. It was the first human retrovirus found. Its relative HTLV-2 followed. It causes adult T-cell leukaemia in a small fraction of carriers, after decades.");
  ev(4, 1980, "1980: Bernard Poiesz and Robert Gallo, with colleagues at the US National Cancer Institute, report the first human retrovirus, from a patient with cutaneous T-cell lymphoma, in the Proceedings of the National Academy of Sciences. It is the first human virus shown to cause cancer.");
  if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
