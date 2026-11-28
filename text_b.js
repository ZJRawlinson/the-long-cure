/* The Long Cure — historical text, eras 3 and 4. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var X = D.TEXT = D.TEXT || {}; X.tech = X.tech || {}; X.ther = X.ther || {}; X.events = X.events || [];
  function t(id, who, text) { X.tech[id] = { who: who, text: text }; }
  function h(id, text) { X.ther[id] = { text: text }; }
  function ev(era, year, text) { X.events.push({ era: era, year: year, text: String(text).replace(/^\d{3,4}s?: /, '') }); }   // the year is shown beside it

  // ---- Era 3: Rays (1895–1945) — technologies ----
  t('institutes', "Rockefeller Institute, New York, 1901; ICRF, London, 1902",
    "Incorporated on 14 June 1901 as the first American institute devoted solely to medical research, with Simon Flexner as director. In London the Royal Colleges of Physicians and Surgeons founded a cancer research fund the following year.");
  t('radioactivity', "Henri Becquerel, 1896; Marie and Pierre Curie, Paris, 1898",
    "Uranium salts fogged a photographic plate. The Curies announced polonium in July 1898 and, with Gustave Bémont, radium in December; by 1902 tonnes of pitchblende residue had yielded one decigram of radium chloride.");
  t('xray_therapy', "Thor Stenbeck and Tage Sjögren, Stockholm, 1899",
    "From 4 July 1899 a woman of 49 with a basal-cell carcinoma of the nose had 99 exposures; she was shown healed that December and, still well, in 1928. Emil Grubbé’s claim to have treated a Chicago patient in January 1896 first appeared in 1933, without records.");
  t('beatson', "George Thomas Beatson, Glasgow Cancer Hospital, 1895–96",
    "On 15 June 1895 he removed both ovaries from a woman of 33 with recurrent breast cancer. The tumour regressed and she lived nearly four more years. The Lancet printed the case in 1896.");
  t('mendel2', "Hugo de Vries, Carl Correns, Erich von Tschermak, 1900",
    "Three botanists reported the ratios that Gregor Mendel had published in 1866. De Vries’s first paper left Mendel out; he conceded priority after Correns named him. Whether Tschermak understood the laws well enough to count as a rediscoverer is disputed.");
  t('transfusion', "Karl Landsteiner, Vienna, 1901",
    "Mixing serum and red cells from himself and five colleagues, he found three patterns of clumping, groups A, B and C, the last later renamed O. Decastello and Sturli added AB in 1902. Nobel Prize, 1930.");
  t('radium_therapy', "Goldberg and London, St Petersburg; Margaret Cleaves, New York, 1903",
    "Two basal-cell carcinomas of the face were treated successfully with radium in St Petersburg, and in September a sealed glass tube of radium bromide was applied to an advanced cervical cancer in New York. Danlos in Paris had treated lupus with it in 1901.");
  t('boveri', "Theodor Boveri, Würzburg, 1902 and 1914",
    "From sea-urchin eggs fertilised by two sperm he argued, in a 64-page monograph of 1914, that a tumour arises from a single cell with an abnormal set of chromosomes. He also predicted chromosomes that inhibit cell division.");
  t('tissue_culture', "Ross Granville Harrison, Johns Hopkins, Baltimore, 1907",
    "Fragments of frog embryo neural tube, placed in a hanging drop of clotted frog lymph, sent out nerve fibres under the microscope. Living tissue could be kept and watched outside the body.");
  t('magic_bullet', "Paul Ehrlich and Sahachiro Hata, Frankfurt, 1909",
    "Compound 606, an arsenical synthesised by Alfred Bertheim in 1907, was found by Hata in 1909 to cure syphilis in rabbits. It was announced at Wiesbaden on 19 April 1910 and sold by Hoechst that year as Salvarsan.");
  t('rous', "Peyton Rous, Rockefeller Institute, New York, 1911",
    "A cell-free filtrate of a spindle-cell sarcoma from a barred Plymouth Rock hen produced the same tumour in other hens. The Nobel Prize came in 1966, 55 years later, when he was 87.");
  t('coal_tar', "Katsusaburo Yamagiwa and Koichi Ichikawa, Tokyo, 1915",
    "Coal tar painted repeatedly on the inner surface of rabbits’ ears for months produced carcinomas: cancer made in the laboratory with a chemical. Yamagiwa was nominated for the Nobel Prize and passed over.");
  t('inbred_mice', "Clarence Cook Little, Bar Harbor, Maine, 1929",
    "He had begun inbreeding the DBA strain at Harvard in 1909. In 1929, backed by Edsel Ford and Roscoe Jackson, he opened the Jackson Laboratory to breed genetically uniform mice for cancer research.");
  t('muller_x', "Hermann Joseph Muller, University of Texas, Austin, 1927",
    "Irradiated fruit flies showed mutation rates about 150 times the natural rate. The paper, in Science on 22 July 1927, was titled \"Artificial transmutation of the gene\". The rays used on tumours also damaged heredity. Nobel Prize, 1946.");
  t('fisher', "Ronald Aylmer Fisher, University College London, 1935",
    "The book, published in Edinburgh by Oliver and Boyd, tests a lady who says she can taste whether milk or tea went into the cup first: eight cups, a 1 in 70 chance of sorting them by luck. It introduced the term \"null hypothesis\".");
  t('fractionation', "Claudius Regaud and Henri Coutard, Institut du Radium, Paris, 1934",
    "Regaud found that a ram’s testes could be sterilised without burning the scrotal skin if the dose was split into three sessions fifteen days apart. Coutard, from 1919, protracted treatment over weeks and set out the method in The Lancet on 7 July 1934.");
  t('pap', "George Papanicolaou and Herbert Traut, New York, 1941–43",
    "Cancer cells shed from the uterus can be recognised in a stained vaginal smear. Papanicolaou first said so at a conference in January 1928; the monograph followed in 1943. Aurel Babeș of Bucharest published a similar method in April 1928.");
  t('penicillin', "Alexander Fleming, 1928; Howard Florey, Ernst Chain, Oxford, 1940–41",
    "On 25 May 1940 eight mice were given lethal streptococci; the four treated ones lived. On 12 February 1941 Albert Alexander, a policeman of 43, began to improve on the drug. The supply, partly recovered from his urine, ran out and he died on 15 March.");
  t('modern_surgery', "Evarts Graham, St Louis, 1933; Harvey Cushing, Boston",
    "On 5 April 1933 Graham removed a whole lung for cancer in one stage; the patient, an obstetrician of 48, lived until 1963. By 1932 Cushing had operated on more than 2,000 brain tumours and brought operative mortality below 10%.");
  t('electron', "Ernst Ruska and Max Knoll, Technische Hochschule Berlin, 1931",
    "The first two-stage instrument magnified about fourteen times. By late 1933 Ruska had reached 12,000 times, beyond the light microscope. Siemens began serial production in 1939. Nobel Prize, 1986.");
  t('nci', "United States Congress; Franklin D. Roosevelt, 5 August 1937",
    "The Act authorised $700,000 a year for cancer research, with powers to make grants to outside scientists and to award training fellowships.");
  t('huggins', "Charles Huggins and Clarence Hodges, University of Chicago, 1941",
    "Castration or oestrogen lowered serum acid phosphatase in men with metastatic prostate cancer. Of 21 men castrated, 15 improved, though only four lived beyond twelve years. Nobel Prize, 1966, shared with Rous.");
  t('avery', "Oswald Avery, Colin MacLeod, Maclyn McCarty, New York, 1944",
    "Purified DNA from type III pneumococci turned unencapsulated type II cells into type III. No protein could be detected in the active material. The paper appeared in the Journal of Experimental Medicine on 1 February 1944.");
  t('mustard', "Louis Goodman and Alfred Gilman, Yale, 1942; published 1946",
    "On 27 August 1942 a man of 47 with lymphosarcoma, recorded as J.D., was injected with a relative of mustard gas entered in his notes as \"substance X\". His tumours regressed, then returned; he died on 1 December. The Bari raid of 1943 came after, not before.");

  // ---- Era 3 — therapies ----
  h('xray', "Early tubes, at about 100 kilovolts, cured superficial skin cancers but could not reach deep tumours without severe burns to the skin above them.");
  h('oophorectomy', "In 1900 Stanley Boyd collected 54 cases and found that about a third of the women benefited, for one to two years.");
  h('radium', "From Stockholm’s Radiumhemmet, Heyman reported in 1924 that 20% of 505 women treated with radium for cervical cancer were free of symptoms at five years.");
  h('fraction', "Of 142 cancers of the larynx and pharynx that Coutard irradiated in Paris between 1920 and 1926, 39 (27%) were free of symptoms at five years.");
  h('smear', "In Britain, smear screening is estimated to prevent up to 5,000 deaths a year from an epidemic that would otherwise have killed about one in 65 women born since 1950.");
  h('thoracic', "Graham’s first pneumonectomy patient lived almost thirty years and outlived him, and Cushing brought operative mortality for brain tumours below 10%.");
  h('adt', "Fifteen of the first 21 men castrated for advanced prostate cancer improved, but only four survived beyond twelve years.");
  h('mustine', "The 1946 report covered 67 patients, chiefly with Hodgkin’s disease, lymphosarcoma and leukaemia; remissions were real but lasted weeks to months.");

  // ---- Era 3 — world news ----
  ev(3, 1904, "1904: Clarence Dally, Thomas Edison’s assistant on X-ray tubes, dies on 2 October aged 39 of cancer arising in radiation burns, after the amputation of both arms. Edison abandons X-ray work.");
  ev(3, 1913, "1913: Ten physicians and five businessmen found the American Society for the Control of Cancer in New York on 22 May. It is renamed the American Cancer Society in 1945.");
  ev(3, 1922, "1922: At Toronto General Hospital Leonard Thompson, a diabetic boy of 14, is injected with pancreatic extract on 11 January, to little effect. A purified preparation given on 23 January works. The extract is insulin.");
  ev(3, 1925, "1925: Harrison Martland reports in JAMA on women who painted luminous watch dials at Orange, New Jersey, pointing the brushes with their lips. Radium is lodged in their bodies; jaw necrosis and anaemia follow.");
  ev(3, 1926, "1926: The Nobel Prize for 1926 goes to Johannes Fibiger for a stomach cancer in rats attributed to a parasitic worm. The finding is later refuted. Yamagiwa, nominated for the coal-tar work, is passed over.");
  ev(3, 1936, "1936: John Bittner at the Jackson Laboratory reports in Science that a liability to mammary cancer passes from mother mouse to young in the milk. The agent proves to be a virus.");

  // ---- Era 4: Molecules (1945–1980) — technologies ----
  t('nih', "National Institutes of Health, Bethesda, 1946",
    "A Research Grants Office opened on 1 January 1946 to take over 66 wartime medical research contracts. By the end of the year 21 study sections were reviewing applications. The budget rose from about $8 million in 1947 to over $1 billion in 1966.");
  t('farber', "Sidney Farber, Children’s Hospital, Boston, 1948",
    "Aminopterin, a folic-acid antagonist from Yellapragada SubbaRow’s chemists at Lederle, produced temporary remissions in 10 of 16 children with acute leukaemia. The report appeared in the New England Journal of Medicine on 3 June 1948.");
  t('rct', "Medical Research Council; Austin Bradford Hill, London, 1948",
    "In the streptomycin trial 107 patients with pulmonary tuberculosis were allocated, by random numbers held in sealed envelopes, to the drug with bed rest or to bed rest alone. At six months 4 of 55 treated patients had died, against 14 of 52 controls.");
  t('double_helix', "James Watson and Francis Crick, Cambridge, 1953",
    "The model, in Nature on 25 April 1953, drew on Photograph 51, taken in London by Rosalind Franklin and Raymond Gosling and shown to Watson by Maurice Wilkins without her knowledge. Franklin died of ovarian cancer in 1958; the men shared the 1962 Nobel Prize.");
  t('hela', "Henrietta Lacks; George Gey, Johns Hopkins, Baltimore, 1951",
    "A biopsy taken on 8 February 1951 gave the first human cells to grow indefinitely in culture. She was 31. She was not told and did not consent. She died on 4 October 1951; her family learned of the cells in 1973.");
  t('doll_hill', "Richard Doll and Bradford Hill, London; Wynder and Graham, 1950",
    "Of 649 men with lung cancer in 20 London hospitals, 2 were non-smokers; of 649 matched controls, 27. Wynder and Graham had reported 684 American cases four months earlier. Graham, surgeon of the first pneumonectomy, died of the disease in 1957.");
  t('megavoltage', "Ivan Smith, London, Ontario; Harold Johns, Saskatoon, 1951",
    "The first patient was treated with a cobalt-60 beam in London, Ontario, on 27 October 1951; Saskatoon followed on 8 November. A linear accelerator first treated a patient at Hammersmith Hospital in England in August 1953, and at Stanford in January 1956.");
  t('ccnsc', "Cancer Chemotherapy National Service Center, Bethesda, 1955",
    "Set up between May and October 1955 with $5 million that the Senate provided at Mary Lasker’s urging, it tested chemicals against transplanted mouse tumours, chiefly leukaemia L1210. By 1974 it was screening over 40,000 compounds a year.");
  t('antimetabolites', "Gertrude Elion, George Hitchings; Charles Heidelberger, 1951–57",
    "Elion and Hitchings made 6-mercaptopurine in 1951; it was approved for leukaemia in 1953, little more than two years later. Heidelberger reported 5-fluorouracil, synthesised at Hoffmann-La Roche, in Nature in 1957. Nobel Prize to Elion and Hitchings, 1988.");
  t('li', "Min Chiu Li and Roy Hertz, National Cancer Institute, 1956",
    "Methotrexate made metastatic choriocarcinoma regress. Li went on treating until the tumour’s hormone was back to normal in the urine; the institute dismissed him in 1957. Women treated to that point stayed well. He and Hertz shared a Lasker Award in 1972.");
  t('coop_groups', "Emil Frei, James Holland, Gordon Zubrod, Bethesda, 1955",
    "A protocol begun in 1955 randomised 65 patients with acute leukaemia at several hospitals to continuous or intermittent methotrexate, each with 6-mercaptopurine. The surgical adjuvant breast project enrolled its first patient on 4 April 1958.");
  t('bmt', "E. Donnall Thomas and Joseph Ferrebee, Cooperstown, New York, 1957",
    "Six patients were given irradiation or chemotherapy and then donor marrow by vein. Grafts took briefly in two; none lived 100 days. Transplants from tissue-matched siblings began in Seattle in 1969. Nobel Prize, 1990.");
  t('philadelphia', "Peter Nowell and David Hungerford, Philadelphia, 1960",
    "All seven patients with chronic granulocytic leukaemia carried the same minute chromosome in their leukaemic cells. In 1973 Janet Rowley in Chicago showed it to be the product of an exchange between chromosomes 9 and 22.");
  t('mrna', "Sydney Brenner, François Jacob, Matthew Meselson, Caltech, 1961",
    "Bacteria grown in heavy isotopes were infected with phage and moved to light medium. No new ribosomes appeared; a new, short-lived RNA attached itself to the old ones. Nature printed the paper on 13 May 1961 beside one from Watson’s laboratory.");
  t('combo', "Emil Frei, Emil Freireich, Vincent DeVita, Bethesda, 1964",
    "Four drugs at once, VAMP, were given to 25 children with leukaemia. MOPP, begun in 1964, put about 80% of 43 patients with advanced Hodgkin’s disease into complete remission. Donald Pinkel in Memphis added irradiation of the central nervous system.");
  t('natural_products', "Robert Noble and Charles Beer, London, Ontario, 1958",
    "Periwinkle leaves, used in Jamaica as a tea for diabetes, did nothing to blood sugar but collapsed the white-cell count of rats; vinblastine was isolated in 1958. Pacific yew bark collected in 1962 gave Wall and Wani taxol, its structure published in 1971.");
  t('cisplatin', "Barnett Rosenberg and Loretta Van Camp, Michigan State, 1965",
    "Current passed between platinum electrodes stopped E. coli dividing; the cells grew into long filaments. The cause was a platinum compound formed at the electrode. In 1969 it was shown to act against tumours in mice.");
  t('mammography', "Sam Shapiro, Philip Strax, Louis Venet, New York, 1963",
    "From December 1963 about 62,000 women aged 40 to 64 in a New York health insurance plan were randomised; half were offered four annual examinations by X-ray and by hand. It was the first randomised trial of screening for any cancer.");
  t('reverse_transcriptase', "Howard Temin and Satoshi Mizutani; David Baltimore, 1970",
    "Temin proposed in 1964 that RNA tumour viruses copy themselves into DNA, against the accepted flow from DNA to RNA, and was not generally believed. Two papers in Nature on 27 June 1970 described the enzyme. Nobel Prize, 1975.");
  t('cancer_act', "United States Congress; Richard Nixon, 23 December 1971",
    "Passed after a campaign led by Mary Lasker, it provided $1.59 billion over three years, made the director of the National Cancer Institute a presidential appointee and authorised 15 new cancer centres.");
  t('two_hit', "Alfred Knudson, M. D. Anderson Hospital, Houston, 1971",
    "From 48 cases of retinoblastoma, by curve-fitting without a computer, he inferred that the tumour requires two mutational events, the first of which may be inherited. The gene was cloned fifteen years later, in 1986.");
  t('recombinant', "Stanley Cohen and Herbert Boyer, Stanford and San Francisco, 1973",
    "The plasmid pSC101, cut at a single site by the enzyme EcoRI, was joined in the test tube to DNA carrying kanamycin resistance and put into E. coli. The bacteria then resisted both tetracycline and kanamycin: the joined plasmid worked and replicated.");
  t('ct', "Godfrey Hounsfield, EMI; James Ambrose, London, 1971",
    "The first patient, a woman of 41 with a suspected frontal-lobe tumour, was scanned at Atkinson Morley’s Hospital on 1 October 1971. The 80 by 80 pixel image showed a cystic tumour, confirmed at operation. Nobel Prize, 1979, shared with Allan Cormack.");
  t('hybridoma', "Georges Köhler and César Milstein, Cambridge, 1975",
    "Spleen cells from a mouse immunised with sheep red blood cells were fused with mouse myeloma cells. The hybrids grew indefinitely and each clone secreted a single antibody. Nature printed the method on 7 August 1975. Nobel Prize, 1984.");
  t('src', "Stehelin, Varmus and Bishop, San Francisco; Peter Vogt, 1976",
    "A DNA probe for src, the cancer gene of the Rous sarcoma virus, bound to the DNA of normal chickens: the viral gene was a captured cellular one. The 1989 Nobel Prize went to Bishop and Varmus; Stehelin, first author, who did the experiments, was left out.");
  t('sanger', "Frederick Sanger, Steve Nicklen, Alan Coulson, Cambridge, 1977",
    "Dideoxy nucleotides that stop a growing DNA chain let the sequence be read from bands on a gel. In the same year the group published the 5,386 nucleotides of phage phiX174, the first DNA genome sequenced. Sanger’s second Nobel Prize followed in 1980.");
  t('adjuvant', "Bernard Fisher, Pittsburgh; Gianni Bonadonna, Milan, 1976",
    "A trial begun in 1971 in 1,665 women found Halsted’s radical mastectomy no better than total mastectomy. In Milan, the drug combination CMF given after mastectomy cut relapse at 27 months from 24% to 5.3%.");
  t('tamoxifen', "Dora Richardson and Arthur Walpole, ICI, Alderley Park, 1962–77",
    "ICI 46,474 was made in 1962 in a search for a contraceptive, and failed as one. In the first trial, at Manchester in 1971, 10 of 46 women with advanced breast cancer responded. Launched in Britain in 1973, it was approved in the United States in December 1977.");
  t('p53', "David Lane, Lionel Crawford; Daniel Linzer, Arnold Levine, 1979",
    "A cell protein of about 53 kilodaltons was found bound to the transforming protein of the monkey virus SV40. For ten years it was classed as an oncogene, because the first cloned copies were mutant. In 1989 the normal gene was shown to suppress tumours.");
  t('ras', "Robert Weinberg; Mariano Barbacid; Michael Wigler, 1982",
    "Three laboratories reported that the cancer gene from a human bladder carcinoma cell line differs from its normal counterpart by one base, G to T, which puts valine in place of glycine at position 12 of the protein.");

  // ---- Era 4 — therapies ----
  h('antifolate', "Remissions in childhood leukaemia were temporary, but drug treatment went on to cure about 70% of women with metastatic choriocarcinoma.");
  h('megavolt', "The Saskatoon cobalt unit treated 6,728 patients before it was replaced in 1972.");
  h('tobacco', "After the Surgeon General’s report of 11 January 1964, when about 42% of American adults smoked, tobacco control is estimated to have averted 8 million premature deaths in the United States by 2012.");
  h('antimet', "6-Mercaptopurine produced complete remissions in about a third of children with acute leukaemia and raised median survival to twelve months, though most relapsed.");
  h('combochemo', "MOPP kept most of its first 43 patients with advanced Hodgkin’s disease in remission beyond four years; by 1972 St Jude reported children with leukaemia in remission years after treatment stopped.");
  h('transplant', "Transplants from matched siblings began in Seattle in 1969; in 1979 Thomas’s group reported on leukaemia patients transplanted in remission rather than at relapse.");
  h('platinum', "With vinblastine and bleomycin it gave complete remission in 74% of 50 men with disseminated testicular cancer at Indiana University, and the drug was approved in the United States on 19 December 1978.");
  h('mammo', "In the New York trial the first report counted 31 deaths from breast cancer among women offered screening against 52 among controls, and at ten years the reduction was about 30%.");
  h('adjuvantchemo', "In a trial of 1,851 women begun in 1976, lumpectomy with irradiation matched mastectomy for survival at twenty years; recurrence in the breast was 14.3% with irradiation and 39.2% without.");
  h('tamox', "Pooled data from 20 trials show that five years of tamoxifen cut deaths from oestrogen-receptor-positive breast cancer by about a third over fifteen years.");

  // ---- Era 4 — world news ----
  ev(4, 1947, "1947: The verdict in the Doctors’ Trial at Nuremberg, against 23 defendants, sets out ten conditions for experiments on human beings. The first reads: \"The voluntary consent of the human subject is absolutely essential.\"");
  ev(4, 1962, "1962: After thalidomide damages about 10,000 children in 46 countries, the Kefauver–Harris Amendments, signed on 10 October, require American drug makers to prove efficacy as well as safety.");
  ev(4, 1964, "1964: Epstein, Achong and Barr at the Middlesex Hospital, London, see herpes-like particles by electron microscope in cultured cells of Burkitt’s lymphoma sent from Uganda. It is the first virus found in a human tumour.");
  ev(4, 1967, "1967: Cicely Saunders opens St Christopher’s Hospice at Sydenham, London, in July. Opioids are given on a regular schedule, and care is directed at what she calls \"total pain\".");
  ev(4, 1971, "1971: Herbst, Ulfelder and Poskanzer in Boston report eight young women with clear-cell adenocarcinoma of the vagina. The mothers of seven had taken diethylstilbestrol in early pregnancy. Such use is then advised against.");
  ev(4, 1980, "1980: On 8 May the World Health Assembly declares smallpox eradicated. The last natural case, a hospital cook at Merca in Somalia, fell ill in October 1977 and recovered.");

  t("warburg", "Otto Warburg, Kaiser Wilhelm Institute for Biology, Berlin-Dahlem, 1924",
    "Slices of tumour turned glucose into lactic acid even with oxygen to spare, as muscle does only when starved of it. Warburg held that damaged respiration causes cancer, which was wrong; but the hunger for glucose is real, and PET scans with radioactive glucose find tumours by it.");
  if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
