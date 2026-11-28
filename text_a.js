/* The Long Cure — historical text, eras 0, 1 and 2. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var X = D.TEXT = D.TEXT || {}; X.tech = X.tech || {}; X.ther = X.ther || {}; X.events = X.events || [];
  function t(id, who, text) { X.tech[id] = { who: who, text: text }; }
  function h(id, text) { X.ther[id] = { text: text }; }
  function ev(era, year, text) { X.events.push({ era: era, year: year, text: String(text).replace(/^\d{3,4}s?: /, '') }); }   // the year is shown beside it

  // ───────── Era 0 · Humours (1543–1660) — technologies
  t("fabrica", "Andreas Vesalius, Padua; printed Basel, 1543",
    "De humani corporis fabrica, seven books drawn from his own dissections, appeared in June 1543, when he was 28 and professor at Padua. It corrected Galen, whose anatomy relied on animals, though it kept some of his errors.");
  t("printing", "Johannes Oporinus, Basel, 1543",
    "The woodblocks, more than 200 of them, were cut in Venice and carried over the Alps to Basel in 1542 for the press of a scholar-printer. Who drew them is uncertain; they are usually credited to the workshop of Titian.");
  t("casebook", "Wilhelm Fabry (Fabricius Hildanus), Basel, 1606",
    "His first Centuria of surgical observations was printed in 1606; six of them eventually recorded 600 cases. One describes cutting out a hard tumour of the breast together with three swollen glands from the armpit.");
  t("pare", "Ambroise Paré, Paris, 1564",
    "Dix livres de la chirurgie described tying the vessels after amputation instead of searing the stump with hot iron, which he had first tried in 1552. He seized each vessel with a forceps he called the bec de corbin.");
  t("glassmaking", "Angelo Barovier, Murano, c. 1450; long in use by 1543",
    "Murano glassmakers produced cristallo, a glass clear enough to be named after rock crystal. The invention is credited to Barovier (1405–1460).");
  t("lensgrinding", "Hans Lipperhey, Middelburg, 1608",
    "On 2 October 1608 a spectacle maker asked the States General for a patent on a tube of two lenses for seeing far things as if near. It was refused, others claiming the same. The rival claim for Zacharias Janssen rests on his son’s word in 1655 and is doubted.");
  t("circulation", "William Harvey, London; printed Frankfurt, 1628",
    "De motu cordis, 72 pages, argued from quantity: within half an hour the heart puts out more blood than the whole body holds, so the blood cannot be newly made and used up. It must return to the heart and go round again.");
  t("compound_microscope", "Galileo Galilei; Giovanni Faber, Accademia dei Lincei, 1624–1625",
    "On 23 September 1624 Galileo sent Federico Cesi of the Lincei an occhialino, a small two-lens instrument for seeing minute things large; the flea, he reported, looked horrible. Faber named it the microscope in 1625.");
  t("lymphatics", "Gaspare Aselli, Milan, 1622; published 1627",
    "Opening a recently fed dog on 23 July 1622 he saw white vessels across the mesentery: the lacteals. He wrongly supposed they ran to the liver; Jean Pecquet traced them to the thoracic duct. Bartholin and Rudbeck then disputed priority over the lymphatics.");
  t("bills", "John Graunt, London, 1662",
    "Natural and Political Observations took twenty years of the weekly parish bills, 229,250 London deaths, and reduced them to tables, including the first life table. He reckoned that 36 of every 100 children died before the age of six.");
  t("royal_society", "Gresham College, London, 28 November 1660",
    "Twelve men met after a lecture by Christopher Wren and resolved to found a college for the promoting of experimental learning. A royal charter followed in 1662. From 1665 Henry Oldenburg printed the Philosophical Transactions, which still appears.");

  // Era 0 — therapies
  h("knife",
    "No outcomes were counted. The patient was awake and the cut took minutes, so only small growths near the surface could be removed whole; Fabry advised leaving alone a tumour too large to excise.");

  // Era 0 — world news
  ev(0, 1546, "1546: Girolamo Fracastoro’s De contagione proposes that diseases are carried by invisible seeds, seminaria, passing by touch, by clothing and bedding, or through the air. Nothing can yet be seen to confirm it.");
  ev(0, 1553, "1553: Michael Servetus describes the passage of blood through the lungs in a work of theology, Christianismi Restitutio. He is burned for heresy at Geneva on 27 October. Three copies of the book survive.");
  ev(0, 1614, "1614: Santorio Santorio of Padua publishes De statica medicina after some thirty years of weighing himself, his food and his excreta in a chair hung from a balance. The weight unaccounted for he calls insensible perspiration.");
  ev(0, 1632, "1632: Marco Aurelio Severino of Naples prints De recondita abscessuum natura, the first textbook of surgical pathology and the first to picture its lesions. He sorts tumours of the breast into four groups, benign and malignant.");
  ev(0, 1649, "1649: A Lyon edition of Zacutus Lusitanus, followed in 1652 by Nicolaes Tulp of Amsterdam, declares cancer contagious, citing breast cancers within one household. The belief is wrong. It isolates patients for over a century.");

  // ───────── Era 1 · Animalcules (1660–1800) — technologies
  t("micrographia", "Robert Hooke, Royal Society, London, 1665",
    "Sixty observations and 38 engraved plates of things seen through the microscope. In a thin slice of cork he found rows of little empty boxes, called them cells, and calculated 1,259,712,000 of them to the cubic inch.");
  t("leeuwenhoek", "Antoni van Leeuwenhoek, Delft, 1676",
    "With single lenses he made himself, the best surviving one magnifying 266 times, he reported on 9 October 1676 thousands of living animalcules in a drop of pepper-water, and in 1677 reckoned over a million. Hooke later confirmed it. He sent the Royal Society some 200 letters in fifty years.");
  t("hospital", "Jean Godinot, Reims, 1740; Middlesex Hospital, London, 1792",
    "A canon’s bequest founded a hospital for cancer patients at Reims in 1740; in 1779 it was made to leave the town, cancer being thought contagious. In London a ward of 12 beds opened in June 1792, endowed by Samuel Whitbread so patients could stay for life.");
  t("ramazzini", "Bernardino Ramazzini, Modena, 1700; Padua, 1713",
    "De morbis artificum diatriba went trade by trade through the diseases of more than fifty occupations. In the chapter on wet-nurses he noted that cancer of the breast was commoner in nuns than in other women, and put it down to celibacy.");
  t("lymph_theory", "Georg Ernst Stahl and Friedrich Hoffmann, c. 1700",
    "Cancer was held to be lymph that had fermented and degenerated, varying in density, acidity and alkalinity. John Hunter agreed, deriving tumours from lymph thrown out by the blood. The theory was wrong: in 1838 Müller showed that tumours are made of cells.");
  t("lind", "James Lind, HMS Salisbury, 20 May 1747",
    "Twelve sailors with scurvy, on the same diet, were given six remedies in pairs. The two given two oranges and a lemon a day were nearly well within six days; none of the others was cured. He published in 1753. The Admiralty issued lemon juice only in 1795.");
  t("morgagni", "Giovanni Battista Morgagni, Padua; printed Venice, 1761",
    "De sedibus et causis morborum, published when he was 79, set out about 700 cases in 70 letters, matching each patient’s symptoms in life to what was found on opening the body. Disease acquired a seat in an organ.");
  t("hunter", "John Hunter, London, 1786",
    "He taught that a tumour which had not yet invaded its surroundings and was still moveable might properly be cut out. His museum, nearly 14,000 preparations from more than 500 species, was bought by the government in 1799 for £15,000.");
  t("pott", "Percivall Pott, St Bartholomew’s Hospital, London, 1775",
    "Chirurgical Observations described a cancer of the scrotum peculiar to chimney sweeps, known in the trade as the soot-wart, and laid it to soot lodged in the folds of the skin. It was the first cancer traced to an occupation.");
  t("vaccination", "Edward Jenner, Gloucestershire, 14 May 1796",
    "He inoculated James Phipps, aged eight, his gardener’s son, with cowpox from the hand of the dairymaid Sarah Nelmes, and on 1 July with smallpox, which did not take. The child was in no position to consent. The Inquiry of 1798 reported 23 cases.");
  t("bichat", "Xavier Bichat, Hôtel-Dieu, Paris, 1800–1801",
    "The Traité des membranes and the four-volume Anatomie générale resolved the organs into 21 kinds of tissue and placed disease in the tissue, not the whole organ. He did it without a microscope, which he distrusted, and died in 1802 aged 30.");

  // Era 1 — therapies
  h("sweeps",
    "The Danish sweeps’ guild told its members to bathe daily, and the cancer became rarer among them. In Britain the Act of 1788 did little more than bar apprentices under eight, and it was poorly enforced.");

  // Era 1 — world news
  ev(1, 1667, "1667: On 15 June in Paris, Jean-Baptiste Denys transfuses about twelve ounces of lamb’s blood into a feverish boy of fifteen, who survives. A later patient dies, and in 1670 the practice is forbidden in France.");
  ev(1, 1721, "1721: Smallpox reaches Boston. Zabdiel Boylston inoculates over 240 people by a method Cotton Mather learned from Onesimus, a man he held enslaved. About 2 in 100 of them die, against 14 in 100 of those who caught it naturally.");
  ev(1, 1761, "1761: John Hill publishes Cautions against the Immoderate Use of Snuff, with six cases of growths in the nose of heavy snuff-takers, two of them ulcerated cancers. It is the first clinical report linking tobacco to cancer.");
  ev(1, 1773, "1773: The Academy of Lyon sets a prize question, What is cancer? Bernard Peyrilhe wins it. He injects fluid from a human breast cancer under the skin of a dog; the animal howls so much that his servants drown it.");
  ev(1, 1785, "1785: William Withering of Birmingham publishes An Account of the Foxglove: 163 cases of dropsy treated with digitalis over ten years, failures included, with the dose and the signs of poisoning set down.");

  // ───────── Era 2 · The Cell (1800–1895) — technologies
  t("university", "Wilhelm von Humboldt, Berlin, 1810; Johns Hopkins, 1876",
    "The University of Berlin opened in October 1810 with 256 students and 52 teachers, on the principle that professors should advance knowledge as well as teach it. Johns Hopkins, founded on a bequest of 7 million dollars, took the model to America in 1876.");
  t("cancer_hospital", "William Marsden, Cannon Row, Westminster, 1851",
    "Five years after his wife died of cancer he opened the Free Cancer Hospital, at first only a dispensary, to treat the disease and to study it, “for at the present time we know absolutely nothing about it”. It moved to the Fulham Road in 1862.");
  t("achromat", "Joseph Jackson Lister, London, 1830",
    "A wine merchant showed, in a paper read to the Royal Society on 21 January 1830, how to space pairs of achromatic lenses at their aplanatic foci so that the spherical errors cancel. Colour-fringed blurs became sharp images. His son was the surgeon.");
  t("cell_theory", "Matthias Schleiden, 1838; Theodor Schwann, Berlin, 1839",
    "Schleiden held that plants are built wholly of cells; Schwann’s Mikroskopische Untersuchungen extended this to animals. Both thought new cells crystallise out of a formless fluid. That part was wrong: Robert Remak showed that cells arise only by division.");
  t("muller", "Johannes Müller, Berlin, 1838",
    "Über den feinern Bau und die Formen der krankhaften Geschwülste showed under the microscope that tumours consist of cells, as healthy tissue does, and not of lymph. He supposed the cells budded from a blastema between normal tissues. They do not.");
  t("mendel", "Gregor Mendel, Brünn, 1865; printed 1866",
    "After eight years and some 28,000 pea plants he reported that seven paired traits are inherited as discrete units, appearing three to one in the second generation of a cross. Read on 8 February and 8 March 1865, the paper lay almost unnoticed until 1900.");
  t("anaesthesia", "William Morton and John Collins Warren, Boston, 16 October 1846",
    "At the Massachusetts General Hospital a dentist gave ether to Gilbert Abbott while the surgeon cut a tumour from his neck. “Gentlemen, this is no humbug,” Warren said. Credit was fought over for years; Crawford Long had operated under ether in 1842.");
  t("aniline", "William Henry Perkin, London, 1856",
    "Aged 18 and trying, in the Easter vacation, to make quinine from coal-tar aniline, he got a black sludge that dyed silk purple. He patented the dye, mauveine, on 26 August 1856 and built a works at Greenford. Histology later took its stains from this industry.");
  t("virchow", "Rudolf Virchow, Pathological Institute, Berlin, 1858",
    "Twenty lectures, printed as Die Cellularpathologie, placed all disease in altered cells: omnis cellula e cellula. The proof that cells come only from cells was Robert Remak’s and went largely uncredited. Virchow wrongly held that cancers spread like a liquid.");
  t("staining", "F. Böhmer, 1865; E. Fischer, 1875; N. Wissowzky, Kazan, 1876",
    "Haematoxylin with alum colours nuclei blue; eosin, a new synthetic dye, colours the rest pink. Wissowzky combined them, and the pair is still the routine stain of pathology. Koch found the tubercle bacillus with a methylene blue stain, soon improved by Paul Ehrlich.");
  t("germ_theory", "Robert Koch, Berlin, 24 March 1882",
    "Before the Berlin Physiological Society he showed that one bacillus, stained, grown in pure culture and inoculated into animals, causes tuberculosis. He had worked out the life cycle of the anthrax bacillus in 1876. Pasteur’s work on putrefaction came earlier.");
  t("antisepsis", "Joseph Lister, Glasgow Royal Infirmary, 1865–1867",
    "On 12 August 1865 he dressed the compound fracture of James Greenlees, aged 11, with carbolic acid; the boy kept his leg. In 1867 the Lancet carried eleven such cases, nine recovered. He reasoned from Pasteur that germs make wounds rot.");
  t("billroth", "Theodor Billroth, Vienna, 29 January 1881",
    "He cut a cancer of the pylorus out of Therese Heller, aged 43, under chloroform, in about an hour and a half. She was eating within a week and died of the disease four months later. Two earlier attempts, by Péan and by Rydygier, had ended in death within days.");
  t("mitosis", "Walther Flemming, Kiel, 1882",
    "Zellsubstanz, Kern und Zelltheilung followed stained threads through the dividing nuclei of salamander cells and named the process mitosis. Waldeyer called the threads chromosomes in 1888. In 1890 David Hansemann found lopsided mitoses in carcinomas.");
  t("halsted", "William Halsted, Johns Hopkins Hospital, Baltimore, 1894",
    "He removed the breast, the pectoral muscle and the glands of the armpit in one piece, and reported that the cancer returned locally in 3 of 50 patients, against more than half in German clinics. The operation was standard for most of a century.");
  t("seed_soil", "Stephen Paget, London, 1889",
    "From the post-mortem records of 735 women dead of cancer of the breast he showed in the Lancet that secondary growths settle in some organs, such as the liver, more often than their blood supply explains. The seed, he wrote, grows only in congenial soil.");
  t("coley", "William Coley, New York Cancer Hospital, 1891",
    "He found the record of Fred Stein, whose recurrent sarcoma of the neck vanished during an attack of erysipelas and who was well seven years on. In 1891 he injected live streptococci into Zola, a man with an inoperable sarcoma. It shrank; he lived eight years.");
  t("microtome", "Charles Minot, 1886; Horace Darwin, Cambridge, 1885",
    "Minot’s automatic rotary microtome cut tissue embedded in paraffin wax into ribbons of thin sections in their proper order; Darwin’s simpler rocking microtome did the same from 1885. A tumour could now be read slice by slice under the microscope.");
  t("xrays", "Wilhelm Conrad Röntgen, Würzburg, 8 November 1895",
    "A screen of barium platinocyanide glowed near a covered discharge tube. On 22 December he photographed the bones of his wife Bertha’s hand, ring and all; on 28 December he handed in his paper. He took no patent. He won the first Nobel Prize in Physics in 1901.");

  // Era 2 — therapies
  h("ether",
    "On 16 October 1846 at the Massachusetts General Hospital, William Morton gave ether while John Collins Warren removed a tumour from the neck of Gilbert Abbott, who felt no pain. ‘Gentlemen, this is no humbug.’ Without antisepsis, many wounds still festered.");
  h("caustic",
    "Pastes of arsenic or zinc chloride were spread on a tumour until it died and fell away, over days or weeks. In 1857 the Middlesex Hospital let the American Jesse Weldon Fell treat patients on its cancer ward with zinc chloride and bloodroot. The results were disputed; the paste destroyed healthy tissue too, and the pain was severe.");
  h("surgery",
    "In Lister’s wards at Glasgow, deaths after amputation fell from about 45 per cent to about 15 per cent by 1869. With the patient asleep and the wound clean, a surgeon could take the time to remove a tumour entire.");
  h("gastrectomy",
    "Billroth’s first patient was eating within a week but died of the cancer four months later. The two attempts before his, by Péan in 1879 and Rydygier in 1880, ended in death within five days and twelve hours.");
  h("mastectomy",
    "Halsted reported local recurrence in 3 of 50 patients. A randomised trial begun in 1971 found, after 25 years, no survival advantage over smaller operations, and the radical procedure was given up.");
  h("coleytox",
    "Coley’s daughter, Helen Coley Nauts, later gathered more than a thousand treated cases and reported many remissions of inoperable cancers, but the series was retrospective and uncontrolled.");

  // Era 2 — world news
  ev(2, 1809, "1809: On Christmas Day in Danville, Kentucky, Ephraim McDowell removes a 22½-pound ovarian tumour from Jane Todd Crawford in 25 minutes, without anaesthetic. She goes home after 25 days and lives another 32 years.");
  ev(2, 1832, "1832: Thomas Hodgkin describes seven patients with enlarged lymph glands and spleen in a paper titled On Some Morbid Appearances of the Absorbent Glands and Spleen. The disease later takes his name.");
  ev(2, 1842, "1842: Domenico Rigoni-Stern analyses the death registers of Verona for 1760 to 1839. Cancer of the womb is rare in nuns and commoner in married women; cancer of the breast the reverse. It is the first statistical study of cancer.");
  ev(2, 1845, "1845: John Hughes Bennett in Edinburgh and, six weeks later, Rudolf Virchow in Berlin each report a patient dead with an enlarged spleen and blood crowded with colourless cells. Virchow names the disease leukaemia in 1847.");
  ev(2, 1895, "1895: Ludwig Rehn of Frankfurt reports tumours of the bladder in 3 of 45 men who make the dye fuchsin from aniline, and blames chemicals passed in the urine. The factory’s own surgeon disputes the finding.");

  if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
