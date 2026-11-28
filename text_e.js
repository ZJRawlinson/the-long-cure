/* The Long Cure — historical text for v2 additions. */
(function (root) {
  'use strict';
  var D = root.GameData = root.GameData || {};
  var X = D.TEXT = D.TEXT || {}; X.tech = X.tech || {}; X.ther = X.ther || {}; X.events = X.events || [];
  function t(id, who, text) { X.tech[id] = { who: who, text: text }; }
  function ev(era, year, text) { X.events.push({ era: era, year: year, text: String(text).replace(/^\d{3,4}s?: /, '') }); }   // the year is shown beside it
  t("transactions", "Henry Oldenburg, London, 1665", "The first issue, dated 6 March 1665, reported a spot in one of the belts of Jupiter and a very odd monstrous calf. It was the secretary's private venture, run at his own risk; the Royal Society took over its management only in 1752.");
  t("coal_gas", "Frederick Winsor; Gas Light and Coke Company, London, 1812", "Chartered on 30 April 1812, it opened the first public gasworks, in Peter Street, Westminster, in September 1813. From 1818 it ran a tar works at Poplar to make something of the by-products.");
  t("organic_chem", "Friedrich Wöhler, Berlin, 1828", "He treated silver cyanate with ammonium chloride, evaporated the filtrate, and obtained crystals that behaved in every test like urea from urine. The report filled four pages of the Annalen der Physik und Chemie.");
  t("borosilicate", "Otto Schott, Ernst Abbe and Carl and Roderich Zeiss; Jena, 1893", "In the summer of 1893 the glass laboratory founded in 1884 put its first heat- and chemical-resistant laboratory ware on sale. In 1915 Corning of New York answered with Pyrex, sold as an American alternative in wartime.");
  t("electricity", "Thomas Edison; Pearl Street Station, New York, 1882", "Steam-driven 27-ton 'Jumbo' dynamos began supplying direct current on 4 September 1882 to about 400 lamps in lower Manhattan. Within a year the station lit some 10,000 lamps for 513 customers.");
  t("congo_ore", "Union Minière du Haut Katanga; Shinkolobwe mine, 1922", "Refining of the Congo pitchblende began at Olen in Belgium in 1922; a gram of radium took about ten tonnes of it, against some 500 tonnes of American carnotite. The price fell from $110 to $70 a milligram and the Colorado mines shut.");
  t("isotopes_program", "Eugene Wigner; Clinton Laboratories, Oak Ridge, 1946", "On 2 August 1946 one millicurie of carbon-14 from the Graphite Reactor left for the Barnard Free Skin and Cancer Hospital in St Louis. In the first year the laboratory made more than 1,000 shipments of 60 isotopes, chiefly iodine-131 and phosphorus-32.");
  t("computers", "J. Presper Eckert and John Mauchly; UNIVAC I, 1951", "Signed over to the US Census Bureau on 31 March 1951, it held 1,000 twelve-character words as pulses in tanks of mercury and read its data from metal magnetic tape. Ferranti had delivered a British rival to Manchester University in February.");
  // More world events (Nov 2026)
  ev(1, 1757, "1757: Henri Le Dran of Paris argues that cancer begins as a local disease and spreads along the lymphatics to the nearest glands, so that early removal can cure it.");
  ev(2, 1801, "1801: An Institution for Investigating the Nature and Cure of Cancer is formed in London in June. In 1802 its medical committee circulates questions to doctors about what the disease is and whether it can be cured.");
  ev(3, 1902, "1902: The Royal Colleges of Physicians and of Surgeons found the Cancer Research Fund in London. It becomes the Imperial Cancer Research Fund in 1904, and part of Cancer Research UK in 2002.");
  ev(4, 1969, "1969: In December Mary Lasker\u2019s Citizens Committee for the Conquest of Cancer buys full pages in the newspapers: \u2018Mr. Nixon: You can cure cancer.\u2019 Two years later he signs the National Cancer Act.");
  ev(4, 1974, "1974: Betty Ford has a mastectomy on 28 September and speaks about it in public. Within weeks women queue for breast examinations, and recorded incidence jumps: the \u2018Betty Ford blip\u2019.");
  ev(5, 1998, "1998: On 23 November 46 US states settle their claims against the largest tobacco companies, for about $206 billion over 25 years; cartoon characters are banned from cigarette advertising.");
  ev(5, 2004, "2004: On 29 March Ireland becomes the first country to ban smoking in all enclosed workplaces, pubs included.");
  ev(7, 2035, "Projected, 2035: Australia\u2019s national strategy aims to eliminate cervical cancer, fewer than 4 cases per 100,000 women, by 2035. Government reports find it on track.");
  if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
