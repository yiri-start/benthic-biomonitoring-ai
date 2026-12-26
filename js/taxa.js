/*
 * Taxon table: order, common name, tolerance value and where that value comes from.
 *
 * basis:
 *   "table"  value printed for this taxon in Mandaville (2002) Table 2, which compiles
 *            Hilsenhoff (1988), Plafkin et al. (1989), Bode et al. (1996) and
 *            Hauer & Lamberti (1996).
 *   "parent" the taxon is not in that table; it carries the value the table prints for the
 *            group that contains it (or used to contain it). `note` names the group.
 *   "rbp"    not in that table; value from US EPA RBP Appendix B (Barbour et al. 1999).
 *   "none"   recognised taxon with no tolerance value here: it counts toward richness and
 *            %EPT but is left out of the FBI.
 *   "coarse" order-level or coarser identification: never given an averaged tolerance value
 *            (McGauley, Tregunno & Jones 2018), so it is left out of the FBI.
 * See docs/METHODS.md for the full references.
 */
(function (root) {
  "use strict";
  var rows = {
    table: [
      ["Baetidae", "Ephemeroptera", "Small minnow mayflies", 4],
      ["Baetiscidae", "Ephemeroptera", "Armoured mayflies", 3],
      ["Caenidae", "Ephemeroptera", "Small squaregill mayflies", 7],
      ["Ephemerellidae", "Ephemeroptera", "Spiny crawler mayflies", 1],
      ["Ephemeridae", "Ephemeroptera", "Burrowing mayflies", 4],
      ["Heptageniidae", "Ephemeroptera", "Flatheaded mayflies", 4],
      ["Leptophlebiidae", "Ephemeroptera", "Prong-gilled mayflies", 2],
      ["Metretopodidae", "Ephemeroptera", "Cleft-footed minnow mayflies", 2],
      ["Oligoneuriidae", "Ephemeroptera", "Brush-legged mayflies", 2],
      ["Polymitarcyidae", "Ephemeroptera", "Pale burrower mayflies", 2],
      ["Potamanthidae", "Ephemeroptera", "Hacklegill mayflies", 4],
      ["Siphlonuridae", "Ephemeroptera", "Primitive minnow mayflies", 7],
      ["Tricorythidae", "Ephemeroptera", "Little stout crawler mayflies", 4],
      ["Capniidae", "Plecoptera", "Small winter stoneflies", 1],
      ["Chloroperlidae", "Plecoptera", "Green stoneflies", 1],
      ["Leuctridae", "Plecoptera", "Rolled-winged stoneflies", 0],
      ["Nemouridae", "Plecoptera", "Spring stoneflies", 2],
      ["Perlidae", "Plecoptera", "Common stoneflies", 1],
      ["Perlodidae", "Plecoptera", "Perlodid stoneflies", 2],
      ["Pteronarcyidae", "Plecoptera", "Giant stoneflies", 0],
      ["Taeniopterygidae", "Plecoptera", "Winter stoneflies", 2],
      ["Brachycentridae", "Trichoptera", "Humpless case-maker caddisflies", 1],
      ["Glossosomatidae", "Trichoptera", "Saddle case-maker caddisflies", 0],
      ["Helicopsychidae", "Trichoptera", "Snail-case caddisflies", 3],
      ["Hydropsychidae", "Trichoptera", "Net-spinning caddisflies", 4],
      ["Hydroptilidae", "Trichoptera", "Micro caddisflies", 4],
      ["Lepidostomatidae", "Trichoptera", "Lepidostomatid caddisflies", 1],
      ["Leptoceridae", "Trichoptera", "Long-horned caddisflies", 4],
      ["Limnephilidae", "Trichoptera", "Northern caddisflies", 4],
      ["Molannidae", "Trichoptera", "Hood case-maker caddisflies", 6],
      ["Odontoceridae", "Trichoptera", "Strong case-maker caddisflies", 0],
      ["Philopotamidae", "Trichoptera", "Finger-net caddisflies", 3],
      ["Phryganeidae", "Trichoptera", "Giant case-maker caddisflies", 4],
      ["Polycentropodidae", "Trichoptera", "Tube-maker caddisflies", 6],
      ["Psychomyiidae", "Trichoptera", "Net-tube caddisflies", 2],
      ["Rhyacophilidae", "Trichoptera", "Free-living caddisflies", 0],
      ["Sericostomatidae", "Trichoptera", "Bushtailed caddisflies", 3],
      ["Uenoidae", "Trichoptera", "Stone-case caddisflies", 3],
      ["Aeshnidae", "Odonata", "Darner dragonflies", 3],
      ["Calopterygidae", "Odonata", "Broad-winged damselflies", 5],
      ["Coenagrionidae", "Odonata", "Narrow-winged damselflies", 9],
      ["Cordulegastridae", "Odonata", "Spiketail dragonflies", 3],
      ["Corduliidae", "Odonata", "Emerald dragonflies", 5],
      ["Gomphidae", "Odonata", "Clubtail dragonflies", 1],
      ["Lestidae", "Odonata", "Spreadwing damselflies", 9],
      ["Libellulidae", "Odonata", "Skimmer dragonflies", 9],
      ["Macromiidae", "Odonata", "Cruiser dragonflies", 3],
      ["Corydalidae", "Megaloptera", "Fishflies and dobsonflies", 0],
      ["Sialidae", "Megaloptera", "Alderflies", 4],
      ["Pyralidae", "Lepidoptera", "Aquatic moths", 5],
      ["Dryopidae", "Coleoptera", "Long-toed water beetles", 5],
      ["Elmidae", "Coleoptera", "Riffle beetles", 4],
      ["Psephenidae", "Coleoptera", "Water pennies", 4],
      ["Athericidae", "Diptera", "Watersnipe flies", 2],
      ["Blephariceridae", "Diptera", "Net-winged midges", 0],
      ["Ceratopogonidae", "Diptera", "Biting midges", 6],
      ["Chironomidae", "Diptera", "Non-biting midges (not split)", 6, "Table value for midges other than blood-red Chironomini"],
      ["Chironomidae (blood-red)", "Diptera", "Blood-red midges", 8],
      ["Dolichopodidae", "Diptera", "Long-legged flies", 4],
      ["Empididae", "Diptera", "Dance flies", 6],
      ["Ephydridae", "Diptera", "Shore flies", 6],
      ["Muscidae", "Diptera", "Muscid flies", 6],
      ["Psychodidae", "Diptera", "Moth flies", 10],
      ["Simuliidae", "Diptera", "Black flies", 6],
      ["Syrphidae", "Diptera", "Rat-tailed maggots", 10],
      ["Tabanidae", "Diptera", "Horse and deer flies", 6],
      ["Tipulidae", "Diptera", "Crane flies", 3],
      ["Gammaridae", "Amphipoda", "Scuds", 4],
      ["Hyalellidae", "Amphipoda", "Hyalellid scuds", 8],
      ["Talitridae", "Amphipoda", "Talitrid scuds", 8],
      ["Asellidae", "Isopoda", "Aquatic sowbugs", 8],
      ["Decapoda", "Decapoda", "Crayfish", 6],
      ["Acariformes", "Acariformes", "Water mites", 4],
      ["Lymnaeidae", "Gastropoda", "Pond snails", 6],
      ["Physidae", "Gastropoda", "Bladder snails", 8],
      ["Sphaeriidae", "Bivalvia", "Fingernail clams", 8],
      ["Oligochaeta", "Oligochaeta", "Aquatic worms", 8],
      ["Turbellaria", "Turbellaria", "Flatworms", 4]
    ],
    parent: [
      ["Isonychiidae", "Ephemeroptera", "Brush-legged mayflies", 2, "Value of Oligoneuriidae, where Isonychia was formerly placed"],
      ["Leptohyphidae", "Ephemeroptera", "Little stout crawler mayflies", 4, "Value of Tricorythidae, the former family name"],
      ["Cambaridae", "Decapoda", "Crayfish", 6, "Value of Decapoda"],
      ["Naididae", "Oligochaeta", "Naidid worms", 8, "Value of Oligochaeta"],
      ["Lumbriculidae", "Oligochaeta", "Lumbriculid worms", 8, "Value of Oligochaeta"],
      ["Planariidae", "Turbellaria", "Planarian flatworms", 4, "Value of Turbellaria"],
      ["Dugesiidae", "Turbellaria", "Planarian flatworms", 4, "Value of Turbellaria"],
      ["Crambidae", "Lepidoptera", "Aquatic moths", 5, "Value of Pyralidae, where aquatic crambids were formerly placed"],
      ["Hydridae", "Hydrozoa", "Hydras", 5, "Value of Hydra"]
    ],
    rbp: [
      ["Tubificidae", "Oligochaeta", "Sludge worms", 10, "Now placed in Naididae; kept separate because many count sheets still split it"],
      ["Enchytraeidae", "Oligochaeta", "Potworms", 10],
      ["Planorbidae", "Gastropoda", "Ramshorn snails", 7],
      ["Hirudinea", "Hirudinea", "Leeches", 10],
      ["Erpobdellidae", "Hirudinea", "Erpobdellid leeches", 8],
      ["Glossiphoniidae", "Hirudinea", "Glossiphoniid leeches", 8]
    ],
    none: [
      ["Ameletidae", "Ephemeroptera", "Combmouthed minnow mayflies"],
      ["Peltoperlidae", "Plecoptera", "Roach-like stoneflies"],
      ["Apataniidae", "Trichoptera", "Early smoky wing sedges"],
      ["Goeridae", "Trichoptera", "Weighted-case caddisflies"],
      ["Dipseudopsidae", "Trichoptera", "Dipseudopsid caddisflies"],
      ["Beraeidae", "Trichoptera", "Beraeid caddisflies"],
      ["Arthropleidae", "Ephemeroptera", "Arthropleid mayflies"],
      ["Belostomatidae", "Hemiptera", "Giant water bugs"],
      ["Nepidae", "Hemiptera", "Waterscorpions"],
      ["Pleidae", "Hemiptera", "Pygmy backswimmers"],
      ["Chrysomelidae", "Coleoptera", "Leaf beetles"],
      ["Curculionidae", "Coleoptera", "Weevils"],
      ["Scirtidae", "Coleoptera", "Marsh beetles"],
      ["Chaoboridae", "Diptera", "Phantom midges"],
      ["Ptychopteridae", "Diptera", "Phantom crane flies"],
      ["Tanyderidae", "Diptera", "Primitive crane flies"],
      ["Pleuroceridae", "Gastropoda", "River snails"],
      ["Dytiscidae", "Coleoptera", "Predaceous diving beetles"],
      ["Gyrinidae", "Coleoptera", "Whirligig beetles"],
      ["Haliplidae", "Coleoptera", "Crawling water beetles"],
      ["Hydrophilidae", "Coleoptera", "Water scavenger beetles"],
      ["Corixidae", "Hemiptera", "Water boatmen"],
      ["Gerridae", "Hemiptera", "Water striders"],
      ["Notonectidae", "Hemiptera", "Backswimmers"],
      ["Veliidae", "Hemiptera", "Riffle bugs"],
      ["Culicidae", "Diptera", "Mosquitoes"],
      ["Dixidae", "Diptera", "Meniscus midges"],
      ["Stratiomyidae", "Diptera", "Soldier flies"],
      ["Crangonyctidae", "Amphipoda", "Crangonyctid scuds"],
      ["Ancylidae", "Gastropoda", "Freshwater limpets"],
      ["Bithyniidae", "Gastropoda", "Faucet snails"],
      ["Hydrobiidae", "Gastropoda", "Mud snails"],
      ["Valvatidae", "Gastropoda", "Valve snails"],
      ["Viviparidae", "Gastropoda", "Mystery snails"],
      ["Dreissenidae", "Bivalvia", "Zebra and quagga mussels"],
      ["Unionidae", "Bivalvia", "Freshwater mussels"]
    ],
    coarse: [
      ["Ephemeroptera", "Ephemeroptera", "Mayflies"],
      ["Plecoptera", "Plecoptera", "Stoneflies"],
      ["Trichoptera", "Trichoptera", "Caddisflies"],
      ["Odonata", "Odonata", "Dragonflies and damselflies"],
      ["Anisoptera", "Odonata", "Dragonflies"],
      ["Zygoptera", "Odonata", "Damselflies"],
      ["Hemiptera", "Hemiptera", "True bugs"],
      ["Megaloptera", "Megaloptera", "Fishflies and alderflies"],
      ["Lepidoptera", "Lepidoptera", "Aquatic moths"],
      ["Coleoptera", "Coleoptera", "Beetles"],
      ["Diptera", "Diptera", "True flies"],
      ["Amphipoda", "Amphipoda", "Scuds"],
      ["Isopoda", "Isopoda", "Aquatic sowbugs"],
      ["Gastropoda", "Gastropoda", "Snails"],
      ["Bivalvia", "Bivalvia", "Clams and mussels"],
      ["Nematoda", "Nematoda", "Roundworms"],
      ["Hydrozoa", "Hydrozoa", "Hydras"]
    ]
  };

  /* Spelling variants and other names seen on count sheets -> name used above. */
  var aliases = {
    "pisidiidae": "Sphaeriidae", "sphaeridae": "Sphaeriidae", "potomanthidae": "Potamanthidae",
    "pelecypoda": "Bivalvia", "coelenterata": "Hydrozoa",
    "hydrachnidia": "Acariformes", "hydracarina": "Acariformes", "trombidiformes": "Acariformes",
    "acari": "Acariformes",
    /* group names as exported by the OBBN database */
    "oligochaetous clitellata": "Oligochaeta", "pisidiidae/sphaeriidae": "Sphaeriidae", "hydrachnidia/acari": "Acariformes",
    "nemata": "Nematoda", "platyhelminthes": "Turbellaria", "cnidaria": "Hydrozoa", "other diptera": "Diptera", "crayfish": "Decapoda",
    "chironomidae (red)": "Chironomidae (blood-red)", "blood-red chironomidae": "Chironomidae (blood-red)",
    "chironomidae (other)": "Chironomidae"
  };

  /* Water mite families all carry the group value, so they are read as Acariformes. */
  ["Hygrobatidae", "Sperchontidae", "Lebertiidae", "Unionicolidae", "Torrenticolidae", "Mideopsidae", "Hydrachnidae",
    "Limnesiidae", "Hydrodromidae", "Eylaidae", "Feltriidae", "Aturidae", "Arrenuridae", "Pionidae", "Hydryphantidae", "Oxidae"
  ].forEach(function (k) { aliases[k.toLowerCase()] = "Acariformes"; });

  var TAXA = Object.create(null), INDEX = Object.create(null);
  Object.keys(rows).forEach(function (basis) {
    rows[basis].forEach(function (r) {
      TAXA[r[0]] = {order: r[1], common: r[2], tol: r[3] == null ? null : r[3], basis: basis, note: r[4] || ""};
      INDEX[r[0].toLowerCase()] = r[0];
    });
  });
  Object.keys(aliases).forEach(function (k) { INDEX[k] = aliases[k]; });

  /* Canonical name for a count-sheet entry, or null when it is not in the table. */
  function lookup(name) { return INDEX[String(name).trim().replace(/\s+/g, " ").toLowerCase()] || null; }

  var api = {TAXA: TAXA, lookup: lookup};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BenthosTaxa = api;
})(typeof self !== "undefined" ? self : this);
