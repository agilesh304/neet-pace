/* ==========================================================================
   NEET 2027 — NMC-VERIFIED SYLLABUS DATA (72 CHAPTERS)
   32 Biology · 20 Chemistry · 20 Physics
   Ordered High -> Low weightage & Low-Math ROI
   ========================================================================== */

export const EXAM_DATE = '2027-05-02';
export const END_SCHEDULE_DATE = '2027-05-01';
export const DEFAULT_START_DATE = '2026-12-11';

export const PACE_CONFIG = {
  fresh: {
    id: 'fresh',
    label: 'Fresh Start',
    shortDesc: '2–3 NCERT pgs + 5–8 easy PYQs / hr',
    chunksPerSlot: 1
  },
  moderate: {
    id: 'moderate',
    label: 'Moderate',
    shortDesc: '4–5 NCERT pgs + 12–15 PYQs / hr',
    chunksPerSlot: 1
  },
  revision: {
    id: 'revision',
    label: 'Revision',
    shortDesc: '1 full chapter recap + 25 PYQs / hr',
    chunksPerSlot: 2
  }
};

export const RECALL_INTERVALS = [1, 3, 7, 21];

function mkCh(id, prefix, num, rank, subj, tier, qs, math, name, alert, chunks, coverageType = null) {
  const chapId = `${prefix}-${String(num).padStart(2, '0')}`;
  const resolvedCoverage = coverageType || (tier === 'Tier 3' ? 'selective-350' : 'full-nmc');
  return {
    id: chapId,
    legacyId: id,
    rank,
    subj,
    tier,
    qs,
    math,
    name,
    alert,
    coverageType: resolvedCoverage,
    chunks: chunks.map((c, i) => ({
      chunkId: `${chapId}-c${i + 1}`,
      chapId,
      chapName: name,
      subj,
      tier,
      lvl: c[0],
      title: c[1],
      pgs: c[2],
      tip: c[3] || 'Read NCERT slowly, underline key terms, then try 5–8 PYQs.'
    }))
  };
}

export const CHAPTERS = [
  // ==================== BIOLOGY TIER 1 (20) ====================
  mkCh('b01','bio',1,1,'Biology','Tier 1','6 Qs','None','Molecular Basis of Inheritance','Highest weightage Bio chapter! Memorize exact NCERT numbers (3.3×10^9 bp).',[
    ['HIGH','DNA Double Helix, Polarity & Packaging','~3 pgs','Draw nucleotide bonds, Chargaff ratios & nucleosome (200 bp, H1 histone).'],
    ['HIGH','Search for Genetic Material (Griffith, Avery, Hershey-Chase)','~3 pgs','32P labels DNA, 35S labels protein coat in Hershey-Chase blender experiment.'],
    ['HIGH','RNA World & Semiconservative Replication','~3 pgs','Meselson-Stahl (15N/14N), Taylor (Vicia faba) & DNA Polymerase 5\'→3\' direction.'],
    ['HIGH','Transcription Unit, Prokaryotic vs Eukaryotic & Splicing','~3 pgs','Promoter/Terminator, Capping (mGppp), Tailing (poly-A) & Intron splicing.'],
    ['HIGH','Genetic Code (64 Codons), tRNA & Mutations','~3 pgs','Memorize 61 sense + 3 stop codons (UAA, UAG, UGA), wobble & frameshift mutations.'],
    ['HIGH','Translation & Lac Operon Regulation','~3 pgs','Peptidyl transferase (23S rRNA ribozyme) + Lac Operon z, y, a genes & lactose inducer.'],
    ['MED','Human Genome Project (HGP) & DNA Fingerprinting','~3 pgs','3164.7 million bp, Dystrophin largest gene, VNTRs & Alec Jeffreys technique.']
  ]),
  mkCh('b02','bio',2,2,'Biology','Tier 1','5 Qs','Low','Principles of Inheritance & Variation','Zero-skip chapter. Master Mendelian ratios, pedigree symbols & disorders.',[
    ['HIGH','Mendel Laws, Monohybrid & Test Cross','~3 pgs','Practice 3:1 phenotypic, 1:2:1 genotypic & 1:1 test cross ratios.'],
    ['HIGH','Incomplete Dominance, Co-dominance & Pleiotropy','~3 pgs','Snapdragon (1:2:1), ABO blood groups (6 genotypes, 4 phenotypes) & Starch grain size.'],
    ['HIGH','Dihybrid Cross, Chromosomal Theory & Linkage (Morgan)','~3 pgs','Sutton & Boveri; Drosophila tight linkage (1.3% white/yellow) vs loose (37.2%).'],
    ['MED','Polygenic Inheritance & Sex Determination','~2 pgs','Human skin colour; XX-XY, ZZ-ZW (birds), XO (grasshopper) & Honeybee haplodiploidy.'],
    ['HIGH','Mutation & Pedigree Analysis Symbols','~3 pgs','Practice autosomal vs X-linked recessive/dominant pedigree shortcuts.'],
    ['HIGH','Mendelian & Chromosomal Disorders','~3 pgs','Sickle cell, α/β-Thalassemia (Chr 16/11), PKU, Down (21), Klinefelter (XXY), Turner (XO).']
  ]),
  mkCh('b03','bio',3,3,'Biology','Tier 1','5 Qs','None','Biotechnology: Principles & Processes','Short, zero-math confidence builder! Every label on pBR322 is a direct MCQ.',[
    ['HIGH','Restriction Enzymes (EcoRI) & Gel Electrophoresis','~3 pgs','Memorize GAATTC palindrome & ethidium bromide UV bands.'],
    ['HIGH','Cloning Vector pBR322 & Selectable Markers','~3 pgs','Learn ampR (PstI, PvuI) & tetR (BamHI, SalI) sites + rop.'],
    ['HIGH','PCR 3 Steps & Competent Host (Heat Shock / Biolistics)','~2 pgs','Denaturation, Annealing, Extension + Taq Polymerase (Thermus aquaticus).'],
    ['LOW','Bioreactors & Downstream Processing','~2 pgs','Quick read of stirred-tank vs sparged-tank diagrams.']
  ]),
  mkCh('b04','bio',4,4,'Biology','Tier 1','4 Qs','None','Biotechnology and its Applications','Pure NCERT reading, huge ROI. Memorize Bt cry genes & Eli Lilly 1983.',[
    ['HIGH','Bt Cotton (cryIAc, cryIIAb) & RNAi (Meloidogyne)','~2 pgs','Distinguish bollworm (cryIAc/IIAb) vs corn borer (cryIAb).'],
    ['HIGH','Genetically Engineered Insulin & ADA Gene Therapy','~2 pgs','C-peptide is absent in mature insulin; ADA 1990 4-year-old girl.'],
    ['MED','Molecular Diagnosis (ELISA, PCR), Transgenic Animals & Biopiracy','~2 pgs','Rosie cow (α-lactalbumin) & Basmati rice biopiracy.']
  ]),
  mkCh('b05','bio',5,5,'Biology','Tier 1','4 Qs','None','Cell Cycle and Cell Division','Guaranteed Q from Prophase-I 5 substages (Leptotene → Diakinesis).',[
    ['HIGH','Interphase (G1, S, G2, G0) & Mitosis Stages','~3 pgs','DNA doubles in S-phase (2C→4C), chromosome number stays 2n!'],
    ['HIGH','Meiosis I: Prophase-I 5 Substages & Crossing Over','~3 pgs','Zygotene=Synapsis, Pachytene=Recombinase, Diplotene=Chiasmata, Diakinesis=Terminalisation.'],
    ['MED','Metaphase-I, Anaphase-I vs Meiosis II & Significance','~2 pgs','Centromere splits in Anaphase-II, NOT Anaphase-I.']
  ]),
  mkCh('b06','bio',6,6,'Biology','Tier 1','4 Qs','None','Cell: The Unit of Life','Pure theory. Focus on organelle functions & 70S vs 80S ribosomes.',[
    ['HIGH','Prokaryotic Cell (Mesosome, Plasmid, 70S, Inclusion Bodies)','~3 pgs','Memorize inclusion bodies (phosphate, cyanophycean, glycogen, gas).'],
    ['HIGH','Endomembrane System (ER, Golgi, Lysosomes, Vacuoles)','~3 pgs','SER = lipids, RER = proteins, Golgi = glycoproteins & glycolipids.'],
    ['MED','Mitochondria, Plastids & Plasma Membrane Fluid Mosaic','~3 pgs','Fluid Mosaic Model (Singer & Nicolson 1972); 52% protein, 40% lipid in RBC.'],
    ['LOW','Cytoskeleton, Cilia/Flagella (9+2), Centriole (9+0) & Nucleus','~2 pgs','Distinguish 9+2 vs 9+0 axoneme & Metacentric/Acrocentric chromosomes.']
  ]),
  mkCh('b07','bio',7,7,'Biology','Tier 1','4 Qs','None','Biomolecules','NMC ADDITION: Classification & Nomenclature of 6 Enzyme Classes is explicitly in syllabus!',[
    ['HIGH','6 Enzyme Classes (NMC!) & Inhibition (Competitive)','~3 pgs','Mnemonic OTHLIL + Competitive inhibition (Malonate on Succinate dehydrogenase).'],
    ['HIGH','Secondary Metabolites Table & Protein Structure Levels','~3 pgs','Memorize NCERT Table 9.3 (Alkaloids, Toxins, Lectins) + Primary to Quaternary.'],
    ['MED','Amino Acids, Lipids & Polysaccharides (Starch, Cellulose, Inulin)','~3 pgs','Inulin is a polymer of fructose; Zwitterion form of amino acids.'],
    ['MED','Nucleic Acids, Nature of Bonds & Enzyme Factors (Km, Temp, pH)','~2 pgs','Glycosidic, Peptide & Phosphodiester bonds; Km definition.']
  ]),
  mkCh('b08','bio',8,8,'Biology','Tier 1','4 Qs','None','Human Reproduction','Focus on Day 14 LH surge, gametogenesis ploidy & placenta hormones.',[
    ['HIGH','Male Reproductive System & Accessory Glands','~2 pgs','Testicular lobules (250), Seminiferous tubules, Leydig cells (androgens), Sertoli cells.'],
    ['HIGH','Female Reproductive System & Mammary Gland','~2 pgs','Uterus layers (Perimetrium, Myometrium, Endometrium) & Fallopian tube parts.'],
    ['HIGH','Gametogenesis: Spermatogenesis vs Oogenesis Ploidy','~3 pgs','Primary spermatocyte (2n) → Secondary (n); 60,000–80,000 primary follicles at puberty.'],
    ['HIGH','Menstrual Cycle (FSH, LH, Estrogen, Progesterone)','~3 pgs','Day 14 LH surge triggers ovulation; Corpus luteum → Progesterone.'],
    ['MED','Fertilisation, Implantation, Placenta & Parturition','~3 pgs','Placenta hormones: hCG, hPL, Estrogen, Progesterone; Relaxin from ovary.']
  ]),
  mkCh('b09','bio',9,9,'Biology','Tier 1','3 Qs','None','Reproductive Health','Very easy, high-scoring chapter. Memorize IUD categories & ART abbreviations.',[
    ['HIGH','Contraceptives (Natural, Barrier, IUDs: CuT/LNG-20, Saheli)','~3 pgs','Saheli is non-steroidal once-a-week pill (CDRI Lucknow).'],
    ['HIGH','ART Techniques (ZIFT, GIFT, IUT, ICSI, AI)','~2 pgs','ZIFT = up to 8 blastomeres into fallopian tube; IUT = >8 into uterus.'],
    ['LOW','STIs (Curable vs Non-curable), MTP Act & Amniocentesis','~2 pgs','Hepatitis-B, Genital Herpes & HIV are non-curable.']
  ]),
  mkCh('b10','bio',10,10,'Biology','Tier 1','4 Qs','None','Sexual Reproduction in Flowering Plants','Check ploidy of Nucellus (2n), MMC (2n), Embryo sac (7-celled 8-nucleate), PEN (3n).',[
    ['HIGH','Stamen, Microsporogenesis & Pollen Grain (Exine/Intine)','~3 pgs','Tapetum nourishes pollen; Sporopollenin in exine; 60% shed at 2-celled stage.'],
    ['HIGH','Pistil, Megasporogenesis & Embryo Sac (7-celled 8-nucleate)','~3 pgs','Polygonum type; Filiform apparatus in synergids guides pollen tube.'],
    ['HIGH','Pollination Agents & Outbreeding Devices','~3 pgs','Autogamy, Geitonogamy, Xenogamy; Cleistogamous flowers (Viola, Oxalis, Commelina).'],
    ['HIGH','Double Fertilisation, Endosperm & Embryo Development','~3 pgs','Syngamy (2n zygote) + Triple fusion (3n PEN); Scutellum = monocot cotyledon.'],
    ['MED','Seed, False Fruits, Apomixis & Polyembryony','~2 pgs','False fruits (Apple, Strawberry, Cashew) + Citrus/Mango polyembryony.']
  ]),
  mkCh('b11','bio',11,11,'Biology','Tier 1','4 Qs','None','Human Health and Disease','NMC ADDITIONS: Explicitly includes Dengue, Chikungunya & Tobacco abuse.',[
    ['HIGH','Bacterial/Viral/Helminth Pathogens + Dengue & Chikungunya (NMC!)','~3 pgs','Aedes aegypti mosquito spreads Dengue & Chikungunya; Widal test for Typhoid.'],
    ['HIGH','Malaria Life Cycle (Plasmodium) & Amoebiasis','~2 pgs','Sporozoites infective stage; Haemozoin causes chills every 3–4 days.'],
    ['HIGH','Innate & Acquired Immunity, Antibodies (IgA/IgE/IgG) & Vaccines','~3 pgs','Colostrum has IgA; Allergy = IgE + Histamine/Serotonin; Primary/Secondary lymphoid organs.'],
    ['MED','AIDS (HIV Retrovirus) & Cancer (Oncogenes, Biopsy)','~3 pgs','Contact inhibition lost in cancer; Reverse transcriptase in HIV.'],
    ['MED','Drugs (Opioids, Cannabinoids, Coca) & Tobacco Abuse (NMC!)','~2 pgs','Nicotine stimulates adrenal gland → raises BP & heart rate.']
  ]),
  mkCh('b12','bio',12,12,'Biology','Tier 1','3 Qs','None','Body Fluids and Circulation','Direct PYQs from ECG waves (P, QRS, T), cardiac cycle & WBC percentages.',[
    ['HIGH','Blood Plasma, WBC Percentages & ABO/Rh Grouping','~3 pgs','Neutrophils 60–65% (max), Basophils 0.5–1% (min); Erythroblastosis foetalis.'],
    ['HIGH','Blood Clotting Cascade & Lymph','~2 pgs','Prothrombin → Thrombin → Fibrin + Ca2+ ions & Thrombokinase.'],
    ['HIGH','Human Heart, Conducting System & Cardiac Cycle (0.8s)','~3 pgs','SA node pacemaker (70–75/min); Lub (AV closure) & Dub (Semilunar closure).'],
    ['MED','ECG Waves (P, QRS, T), Double Circulation & Disorders','~2 pgs','P = atrial depol, QRS = ventricular depol, T = ventricular repol.']
  ]),
  mkCh('b13','bio',13,13,'Biology','Tier 1','2 Qs','None','Breathing and Exchange of Gases','Master lung volumes/capacities arithmetic & O2 dissociation curve shifts.',[
    ['HIGH','Mechanism of Breathing, Lung Volumes & Capacities','~3 pgs','Practice FRC = ERV + RV and VC = ERV + TV + IRV.'],
    ['HIGH','Exchange of Gases, O2 Dissociation Curve & CO2 Transport','~3 pgs','70% CO2 travels as bicarbonate via Carbonic Anhydrase; Bohr effect.'],
    ['LOW','Regulation of Respiration & Respiratory Disorders','~2 pgs','Pneumotaxic centre in Pons; Emphysema (cigarette smoking damages alveolar walls).']
  ]),
  mkCh('b14','bio',14,14,'Biology','Tier 1','2 Qs','None','Excretory Products & Elimination','Descending Henle limb is permeable to water; Ascending is impermeable to water.',[
    ['HIGH','Ammonotelic/Ureotelic/Uricotelic & Nephron Structure','~2 pgs','Birds/Reptiles/Insects = Uricotelic; Juxtamedullary nephrons have long Henle loop.'],
    ['HIGH','Urine Formation & Reabsorption Sites (PCT/Henle/DCT)','~3 pgs','PCT reabsorbs 70–80% electrolytes & all glucose; GFR = 125 mL/min.'],
    ['HIGH','Counter-Current Mechanism, RAAS/ADH/ANF & Disorders','~3 pgs','Osmolarity gradient 300 to 1200 mOsmol/L; ANF checks RAAS.']
  ]),
  mkCh('b15','bio',15,15,'Biology','Tier 1','3 Qs','None','Chemical Coordination & Integration','Memorize Pituitary, Thyroid, Adrenal hormones & Peptide vs Steroid action.',[
    ['HIGH','Hypothalamus & Pituitary Hormones (GH, Oxytocin, ADH)','~3 pgs','Diabetes insipidus = ADH deficiency; Acromegaly = excess GH in adults.'],
    ['HIGH','Thyroid, Parathyroid & Thymus Hormones','~2 pgs','PTH increases blood Ca2+; TCT lowers blood Ca2+; Thymosin → T-lymphocytes.'],
    ['HIGH','Adrenal, Pancreas & Gonadal Hormones','~3 pgs','Aldosterone, Cortisol, Catecholamines; Insulin vs Glucagon.'],
    ['MED','Heart (ANF), Kidney, GI Hormones & Mechanism of Action','~2 pgs','Peptide = 2nd messenger (cAMP); Steroid/Thyroid = intracellular receptor.']
  ]),
  mkCh('b16','bio',16,16,'Biology','Tier 1','2 Qs','None','Neural Control and Coordination','NMC DELETED: Reflex Action, Human Eye & Human Ear are DELETED — skip completely!',[
    ['HIGH','Neuron Structure & Nerve Impulse (Resting -70mV, Na+, K+)','~3 pgs','Depolarisation = Na+ influx; Repolarisation = K+ efflux; Saltatory conduction.'],
    ['HIGH','Synapse (Electrical vs Chemical) & Neurotransmitters','~2 pgs','Synaptic cleft + Ca2+ triggers vesicle fusion in chemical synapse.'],
    ['HIGH','Human Brain Parts (Forebrain, Midbrain, Hindbrain)','~3 pgs','Hypothalamus = thermoregulation, hunger & thirst; Limbic system = emotions.']
  ]),
  mkCh('b17','bio',17,17,'Biology','Tier 1','2 Qs','None','Locomotion and Movement','During contraction: A-band stays constant; I-band & H-zone shorten.',[
    ['HIGH','Types of Movement & Sarcomere Structure (Actin/Myosin)','~2 pgs','Troponin, Tropomyosin & Meromyosin (HMM + LMM).'],
    ['HIGH','Sliding Filament Theory & Red vs White Muscle Fibres','~3 pgs','Ca2+ binds to Troponin to unmask actin active sites; A-band stays constant.'],
    ['MED','Axial/Appendicular Skeleton, Joints & Disorders','~3 pgs','Learn Hinge, Ball & Socket, Pivot, Saddle examples; Myasthenia gravis & Tetany.']
  ]),
  mkCh('b18','bio',18,18,'Biology','Tier 1','3 Qs','Low','Organisms and Populations','NMC DELETED: Skip Habitat/Niche & Abiotic Adaptations (Conformer/Regulator).',[
    ['HIGH','Population Attributes, Sex Ratio & Age Pyramids','~2 pgs','Expanding, Stable & Declining pyramids; Natality/Mortality/Immigration.'],
    ['HIGH','Exponential vs Logistic Growth (Verhulst-Pearl)','~3 pgs','dN/dt = rN((K-N)/K); Sigmoid curve when resources are limiting.'],
    ['HIGH','Population Interactions (+/+, +/-, -/-, +/0)','~3 pgs','Memorize NCERT Table 11.1 + Fig-Wasp, Ophrys, Cuscuta & Balanus-Chathamalus.']
  ]),
  mkCh('b19','bio',19,19,'Biology','Tier 1','3 Qs','None','Ecosystem','NMC DELETED: Skip Ecological Succession, Nutrient Cycles (C/P) & Ecosystem Services!',[
    ['HIGH','Ecosystem Structure & Productivity (GPP, NPP, Secondary)','~2 pgs','NPP = GPP - R; Oceans have low NPP (55B tons) despite 70% area.'],
    ['HIGH','Decomposition 5 Steps & Energy Flow (10% Law, Food Web)','~3 pgs','Fragmentation → Leaching → Catabolism → Humification → Mineralisation.'],
    ['HIGH','Ecological Pyramids (Number, Biomass, Energy)','~2 pgs','Pyramid of Energy is ALWAYS upright; Biomass in sea is inverted.']
  ]),
  mkCh('b20','bio',20,20,'Biology','Tier 1','3 Qs','None','Biodiversity and Conservation','NMC ADDITION: Sacred Groves & Red Data Book (IUCN Red List) are in scope.',[
    ['HIGH','Levels, Global Patterns & Species-Area Curve (Z)','~3 pgs','log S = log C + Z log A; Z = 0.1–0.2 (regions), 1.15 (frugivorous birds/mammals).'],
    ['HIGH','Loss of Biodiversity (The Evil Quartet) & Red Data Book (NMC!)','~2 pgs','Habitat loss & fragmentation is the #1 cause of extinction; IUCN Red List.'],
    ['HIGH','In-situ (Sacred Groves, Hotspots) vs Ex-situ Conservation','~3 pgs','34 Hotspots; Cryopreservation, Seed banks & Zoological parks = Ex-situ.']
  ]),

  // ==================== CHEMISTRY TIER 1 (12) ====================
  mkCh('c01','chem',1,1,'Chemistry','Tier 1','4 Qs','None','Chemical Bonding & Molecular Structure','Highest-ROI Chemistry chapter! Zero math, 3–4 guaranteed MCQs.',[
    ['HIGH','Ionic/Covalent Bonds, Lattice Energy & Fajan Rule','~2 pgs','Small cation, large anion = higher covalent character (Fajan rule).'],
    ['HIGH','VSEPR Shapes (SF4, ClF3, XeF4, BrF5) & Lone Pairs','~3 pgs','Practice counting lone pairs to predict exact geometries.'],
    ['HIGH','VBT, Hybridisation (sp, sp2, sp3, sp3d, sp3d2) & Bond Angles','~3 pgs','Count sigma bonds + lone pairs; NH3 (107°) > PH3 (93.6°).'],
    ['HIGH','Molecular Orbital Theory (Bond Order, O2/B2/C2)','~3 pgs','B2 and O2 are paramagnetic! Remember 14e- = BO 3.'],
    ['MED','Dipole Moment (NH3 vs NF3), Resonance & H-Bonding','~3 pgs','o-Nitrophenol = intramolecular H-bond (steam volatile).']
  ]),
  mkCh('c02','chem',2,2,'Chemistry','Tier 1','3 Qs','None','Coordination Compounds','Memorize Strong vs Weak field ligands & magnetic moment √(n(n+2)).',[
    ['HIGH','Werner Theory, Coordination Number & IUPAC Naming','~3 pgs','Practice 10 NCERT naming examples & counter-ion precipitation.'],
    ['HIGH','Isomerism (Ionisation, Linkage, Geometrical, Optical)','~3 pgs','Ambidentate ligands (NO2-, SCN-) show linkage; [M(AA)3] optical.'],
    ['HIGH','VBT & Crystal Field Theory (Octahedral vs Tetrahedral)','~3 pgs','CO, CN-, en, NH3 = Strong field; Δt = 4/9 Δo.'],
    ['MED','Magnetic Moment, Colour & Metal Carbonyls (Synergic Bonding)','~2 pgs','μ = √(n(n+2)) BM; CO pi-acceptor synergic bond.']
  ]),
  mkCh('c03','chem',3,3,'Chemistry','Tier 1','2 Qs','None','Classification of Elements & Periodicity','Zero math! Memorize IE exceptions (N>O, Be>B) & EA exception (Cl>F).',[
    ['HIGH','Modern Periodic Table, IUPAC >100 Naming & Block Trends','~2 pgs','Practice Z = 101–118 systematic IUPAC names (Unnilquadium etc.).'],
    ['HIGH','Atomic/Ionic Radius & Isoelectronic Size Order','~2 pgs','More positive charge = smaller radius in isoelectronic ions.'],
    ['HIGH','IE (N>O, Be>B), EA (Cl>F, S>O) & Oxide Nature','~3 pgs','Half-filled 2p³ makes N > O in first IE; Amphoteric oxides (Al2O3, ZnO).']
  ]),
  mkCh('c04','chem',4,4,'Chemistry','Tier 1','3 Qs','None','d- and f-Block Elements','Pure NCERT Inorganic — read highlighted trends & KMnO4/K2Cr2O7 reactions.',[
    ['HIGH','3d Config Exceptions (Cr, Cu), Oxidation States & Catalytic Prop','~3 pgs','Mn shows max oxidation state (+7) in 3d series; Cu+ disproportionates.'],
    ['HIGH','Interstitial Compounds, Alloy Formation & KMnO4 / K2Cr2O7','~3 pgs','KMnO4 acts as oxidant in acidic, neutral & alkaline media.'],
    ['HIGH','Lanthanoids & Actinoids: Lanthanoid Contraction','~2 pgs','Zr & Hf have almost identical radii due to 4f poor shielding.']
  ]),
  mkCh('c05','chem',5,5,'Chemistry','Tier 1','3 Qs','None','p-Block Elements (Updated NMC)','NMC ALERT: General Trends & Anomalous Behaviour ONLY. Skip Borax, Silicones & industrial processes.',[
    ['HIGH','Group 13 & 14 General Trends, Inert Pair Effect & Allotropes','~3 pgs','Tl+, Pb2+ more stable down group; B & C anomalous behaviour.'],
    ['HIGH','Group 15 Trends, Anomalous N & Hydride Boiling/Basicity','~3 pgs','NH3 > BiH3 > SbH3 > AsH3 > PH3 boiling point; Bi3+ stability.'],
    ['HIGH','Group 16 & 17 Trends, Oxoacids & Interhalogen Compounds','~3 pgs','Acidic strength: HClO4 > HClO3 > HClO2 > HClO; Bond dissociation Cl2 > Br2 > F2 > I2.'],
    ['HIGH','Group 18 Trends & Xenon Fluorides/Oxides Shapes','~2 pgs','XeF2 (linear), XeF4 (sq planar), XeF6 (distorted oct), XeOF4 (sq pyramidal).']
  ]),
  mkCh('c06','chem',6,6,'Chemistry','Tier 1','3 Qs','None','Organic Chemistry: Basic Principles (GOC)','Foundation of all Organic! Take it slow and master stability orders.',[
    ['HIGH','IUPAC Nomenclature & Structural/Geometrical Isomerism','~3 pgs','Priority order of functional groups; E/Z & cis/trans basics.'],
    ['HIGH','Electronic Effects: Inductive (-I/+I), Electromeric & Resonance (+M/-M)','~3 pgs','Compare +M vs -I halogens; resonance structures stability rules.'],
    ['HIGH','Hyperconjugation, Carbocation, Carbanion & Radical Stability','~3 pgs','Count α-hydrogens for alkene & carbocation stability; 3° > 2° > 1°.'],
    ['MED','Acidity/Basicity Comparison & Aromaticity (Hückel 4n+2)','~3 pgs','Ortho effect in benzoic acid; Cyclopentadienyl anion aromaticity.'],
    ['MED','Purification & Qualitative Analysis (Lassaigne Test, Carius)','~3 pgs','Prussian blue = N; Violet with nitroprusside = S; Dumas/Kjeldahl.']
  ]),
  mkCh('c07','chem',7,7,'Chemistry','Tier 1','3 Qs','None','Hydrocarbons','Ozonolysis trick: break C=C double bond and put =O on both sides!',[
    ['HIGH','Alkanes: Wurtz, Kolbe Electrolysis & Conformations (Ethane)','~2 pgs','Staggered conformation is more stable than eclipsed (torsional strain).'],
    ['HIGH','Alkenes: Saytzeff, Markovnikov & Peroxide (Kharasch) Effect','~3 pgs','Anti-Markovnikov peroxide effect works ONLY with HBr!'],
    ['HIGH','Alkenes/Alkynes: Ozonolysis, Lindlar Catalyst & Acidic Terminal H','~3 pgs','Terminal alkynes react with NaNH2 & ammoniacal AgNO3/Cu2Cl2.'],
    ['HIGH','Benzene Aromaticity & Electrophilic Substitution (Friedel-Crafts)','~3 pgs','o/p vs m-directing groups; Friedel-Crafts fails on nitrobenzene/aniline.']
  ]),
  mkCh('c08','chem',8,8,'Chemistry','Tier 1','2 Qs','None','Haloalkanes and Haloarenes','SN1 vs SN2 reactivity order is one of the easiest 4-mark Organic Qs.',[
    ['HIGH','Preparation, Finkelstein, Swarts & Sandmeyer Reactions','~2 pgs','Finkelstein (NaI/acetone) makes R-I; Swarts makes R-F.'],
    ['HIGH','SN1 (3°>2°>1°) vs SN2 (1°>2°>3°) & Optical Activity','~3 pgs','SN1 = Racemisation; SN2 = Walden Inversion; Allylic/Benzylic fast in SN1.'],
    ['MED','Elimination (E1/E2), Wurtz-Fittig & Aryl Halide Low Reactivity','~2 pgs','Resonance gives C-X partial double bond character in haloarenes.']
  ]),
  mkCh('c09','chem',9,9,'Chemistry','Tier 1','2 Qs','None','Alcohols, Phenols and Ethers','Focus on Lucas test, Phenol acidity & Williamson ether synthesis.',[
    ['HIGH','Alcohols: Hydroboration-Oxidation, Lucas Test & Dehydration','~3 pgs','3° alcohol gives immediate turbidity with ZnCl2 + conc. HCl; Carbocation rearrangement.'],
    ['HIGH','Phenols: Acidity Order, Reimer-Tiemann & Kolbe Reactions','~3 pgs','Reimer-Tiemann (CHCl3/NaOH → Salicylaldehyde); Kolbe (CO2 → Salicylic acid).'],
    ['HIGH','Ethers: Williamson Synthesis & HI Cleavage','~2 pgs','Williamson fails with 3° alkyl halide; 3° ether + HI gives SN1 (3° iodide).']
  ]),
  mkCh('c10','chem',10,10,'Chemistry','Tier 1','3 Qs','None','Aldehydes, Ketones & Carboxylic Acids','Keep a 1-page Reagent → Product sheet for Aldol, Cannizzaro & Tollens.',[
    ['HIGH','Preparation: Rosenmund, Stephen, Etard & Gatterman-Koch','~2 pgs','DIBAL-H reduces esters/nitriles to aldehydes; Etard (CrO2Cl2).'],
    ['HIGH','Nucleophilic Addition Reactivity & Tollens / Fehling / Iodoform','~3 pgs','Aldehydes > Ketones; Benzaldehyde does NOT give Fehling test!'],
    ['HIGH','Aldol Condensation (α-H) vs Cannizzaro (No α-H)','~3 pgs','HCHO & Benzaldehyde give Cannizzaro with conc. NaOH.'],
    ['HIGH','Named Reductions (Clemmensen, Wolff-Kishner) & Oxidation','~2 pgs','Clemmensen (Zn-Hg/HCl) for acid-stable; Wolff-Kishner (NH2NH2/KOH) for base-stable.'],
    ['MED','Carboxylic Acid Acidity Order, Esterification & HVZ Reaction','~2 pgs','EWG (-NO2, -F) increases acidity; HVZ (Red P + X2) substitutes α-H.']
  ]),
  mkCh('c11','chem',11,11,'Chemistry','Tier 1','2 Qs','None','Amines','Memorize 213 (Methyl) vs 231 (Ethyl) aqueous basicity order!',[
    ['HIGH','Preparation: Gabriel Phthalimide & Hoffmann Bromamide','~2 pgs','Hoffmann bromamide gives 1° amine with 1 less carbon; Gabriel gives only 1° aliphatic.'],
    ['HIGH','Basicity Order (Gas vs Aq 213/231) & Aniline','~3 pgs','Gas phase is always 3° > 2° > 1°; Methyl aq = 213, Ethyl aq = 231.'],
    ['HIGH','Hinsberg, Carbylamine & Diazonium Salt Coupling','~3 pgs','Carbylamine (foul smell) ONLY for 1° amines; Hinsberg separates 1°/2°/3°.']
  ]),
  mkCh('c12','chem',12,12,'Chemistry','Tier 1','2 Qs','None','Biomolecules (Chemistry)','Overlaps heavily with Biology Biomolecules — double benefit!',[
    ['HIGH','Carbohydrates: Glucose Reactions (HI, Br2, HNO3) & Anomers','~3 pgs','Sucrose is a NON-reducing sugar (Maltose & Lactose are reducing).'],
    ['HIGH','Amino Acids (Zwitterion, Essential) & Protein Denaturation','~2 pgs','Denaturation destroys 2°/3° structure, keeps 1° sequence intact.'],
    ['MED','Vitamins Deficiency Table & Nucleic Acids (DNA vs RNA Bases)','~2 pgs','Water-soluble: B, C; Fat-soluble: A, D, E, K; Uracil in RNA.']
  ]),

  // ==================== PHYSICS TIER 1 (10) ====================
  mkCh('p01','phys',1,1,'Physics','Tier 1','3 Qs','None','Semiconductor Electronics','NMC DELETED: Transistors & Oscillators are DELETED! Focus on Diodes & Logic Gates.',[
    ['HIGH','Intrinsic vs Extrinsic Semiconductors (n-type / p-type)','~2 pgs','Pentavalent (P, As) = n-type; Trivalent (B, Al, In) = p-type; ne·nh = ni².'],
    ['HIGH','p-n Junction Diode, Forward/Reverse Bias & Rectifiers','~3 pgs','Half-wave vs Full-wave rectifier frequency & ripple factor.'],
    ['HIGH','Zener Diode Regulator, LED, Photodiode & Logic Gates','~3 pgs','NAND & NOR are universal gates — practice 10 circuit PYQs.']
  ]),
  mkCh('p02','phys',2,2,'Physics','Tier 1','2 Qs','Low','Units, Measurements & Exp. Skills','NMC ADDITION: Vernier Callipers & Screw Gauge Least Count are high yield!',[
    ['HIGH','Dimensional Analysis & Checking Formula Consistency','~2 pgs','Find dimensions of G, h, ε0, μ0, η — guaranteed 4 marks.'],
    ['HIGH','Significant Figures & % Error Propagation','~3 pgs','ΔZ/Z = a(ΔA/A) + b(ΔB/B) + c(ΔC/C) — super easy 4 marks.'],
    ['HIGH','Vernier Callipers & Screw Gauge Least Count (NMC Exp!)','~2 pgs','Screw Gauge LC = Pitch / Number of circular divisions; Zero error sign.']
  ]),
  mkCh('p03','phys',3,3,'Physics','Tier 1','2 Qs','Low','Dual Nature of Radiation & Matter','NMC DELETED: Davisson-Germer experiment is DELETED.',[
    ['HIGH','Photoelectric Equation (Kmax = hν - φ0) & Graphs','~3 pgs','Stopping potential V0 depends ONLY on frequency, not intensity.'],
    ['HIGH','de Broglie Wavelength (λ = 12.27/√V Å) & Photon Momentum','~2 pgs','Memorize the 12.27/√V Å shortcut for electrons!']
  ]),
  mkCh('p04','phys',4,4,'Physics','Tier 1','2 Qs','Low','Atoms','Direct ratio formulas only — overlaps with Chemistry Structure of Atom.',[
    ['HIGH','Rutherford Scattering & Bohr Ratios (r ∝ n²/Z, E = -13.6 Z²/n² eV)','~3 pgs','Ground state H energy = -13.6 eV, n=2 = -3.4 eV; Distance of closest approach.'],
    ['HIGH','Hydrogen Spectral Series (Lyman/Balmer/Paschen) & Transitions','~2 pgs','Lyman = UV, Balmer = Visible, Paschen = IR; Max lines = n(n-1)/2.']
  ]),
  mkCh('p05','phys',5,5,'Physics','Tier 1','2 Qs','Low','Nuclei','NMC DELETED: Radioactivity, Half-Life & Decay Law are DELETED — skip!',[
    ['HIGH','Nuclear Size (R = R0 A^1/3), Constant Density & Isotopes/Isobars','~2 pgs','Nuclear density is independent of mass number A!'],
    ['HIGH','Mass Defect, Binding Energy Curve & Fission/Fusion','~3 pgs','1 amu = 931.5 MeV; Fe-56 has highest BE/nucleon.']
  ]),
  mkCh('p06','phys',6,6,'Physics','Tier 1','1 Q','None','Electromagnetic Waves','Easiest 4 marks in all of Physics — zero heavy math!',[
    ['HIGH','Displacement Current & Maxwell Equations Conceptual','~2 pgs','I_d = ε0 (dΦ_E/dt); Changing E produces B.'],
    ['HIGH','EM Spectrum Order (Radio → Gamma), c = E0/B0 & Uses','~2 pgs','E, B and wave propagation direction are mutually perpendicular.']
  ]),
  mkCh('p07','phys',7,7,'Physics','Tier 1','2 Qs','Low','Gravitation','NMC DELETED: Geostationary Satellites are DELETED.',[
    ['HIGH','Newton Law, Gravitational Field & Potential Energy','~2 pgs','Inside hollow sphere E = 0, V = -GM/R (constant).'],
    ['HIGH','Variation of g with Height, Depth & Latitude','~3 pgs','g_h = g(1 - 2h/R), g_d = g(1 - d/R); max at poles.'],
    ['HIGH','Escape Velocity (√2gR), Orbital Velocity & Kepler Laws','~3 pgs','v_e = √2 × v_o; Kepler 3rd law T² ∝ R³; Areal velocity constant.']
  ]),
  mkCh('p08','phys',8,8,'Physics','Tier 1','2 Qs','Low','Kinetic Theory of Gases (KTG)','Short direct-formula chapter with very predictable NEET questions.',[
    ['HIGH','Ideal Gas Assumptions, Pressure & v_rms = √(3RT/M)','~2 pgs','Remember v_rms > v_avg > v_mp; Kinetic energy = 3/2 k_B T per molecule.'],
    ['HIGH','Degrees of Freedom (f=3,5,6), γ = 1 + 2/f & Mean Free Path','~2 pgs','Monoatomic f=3 (γ=5/3), Diatomic f=5 (γ=7/5); λ = 1/(√2 π d² n).']
  ]),
  mkCh('p09','phys',9,9,'Physics','Tier 1','2 Qs','Low','Thermodynamics (Physics)','NMC DELETED: Carnot Cycle, Heat Engines & Refrigerators are DELETED — do NOT study!',[
    ['HIGH','Zeroth Law, First Law (ΔQ = ΔU + ΔW) & PV Graph Work','~3 pgs','Work done = Area under P-V curve; ΔU depends only on T.'],
    ['HIGH','Specific Heats (Cp - Cv = R) & Second Law Statement','~2 pgs','Mayer relation Cp - Cv = R; Kelvin-Planck & Clausius statements.'],
    ['HIGH','Isothermal, Adiabatic, Isobaric & Isochoric Processes','~3 pgs','Adiabatic curve is steeper than Isothermal curve (slope γ×).']
  ]),
  mkCh('p10','phys',10,10,'Physics','Tier 1','3 Qs','Low','Current Electricity','NMC DELETED: Potentiometer & Carbon Resistor Colour Code are DELETED!',[
    ['HIGH','Drift Velocity, Ohm Law & Temperature Dependence of Resistivity','~3 pgs','Metals resistivity increases with T; Semiconductors decrease with T.'],
    ['HIGH','Series/Parallel Combinations & Kirchhoff Laws (KCL/KVL)','~3 pgs','Practice simple 2-loop KVL & symmetry circuits.'],
    ['HIGH','Cells (V = E - Ir), Grouping & Electrical Power/Heating','~2 pgs','P = V²/R = I²R; Max power when external R = internal r.'],
    ['HIGH','Balanced Wheatstone Bridge & Meter Bridge (NMC Exp!)','~2 pgs','Meter bridge is an explicit NMC Experimental Skill!']
  ]),

  // ==================== TIER 2: BIOLOGY (12) ====================
  mkCh('b21','bio',21,21,'Biology','Tier 2','1 Q','None','The Living World','NMC DELETED: Skip Taxonomic Aids (Herbarium, Gardens, Museums, Keys).',[
    ['HIGH','Characteristics of Living & Binomial Nomenclature Rules','~2 pgs','ICBN/ICZN; Italics/underlined, Genus capital, species small.'],
    ['HIGH','Taxonomic Categories Hierarchy (NCERT Table 1.1)','~2 pgs','Memorize Man, Housefly, Mango & Wheat families/orders.']
  ]),
  mkCh('b22','bio',22,22,'Biology','Tier 2','3 Qs','None','Biological Classification','Memorize 5-Kingdom table & Fungi 4 classes examples.',[
    ['HIGH','5-Kingdom Table & Monera (Archaebacteria, Cyanobacteria)','~3 pgs','Methanogens in ruminant gut; Nostoc/Anabaena heterocysts.'],
    ['HIGH','Kingdom Protista & Fungi 4 Classes (Phyco/Asco/Basidio/Deutero)','~3 pgs','Diatoms chief producers in oceans; Deuteromycetes = imperfect fungi.'],
    ['HIGH','Viruses, Viroids, Prions & Lichens','~2 pgs','Viroids (T.O. Diener 1971) = free RNA without protein coat.']
  ]),
  mkCh('b23','bio',23,23,'Biology','Tier 2','3 Qs','None','Plant Kingdom','NMC DELETED: Skip Angiosperms & Plant Life Cycles (Haplontic/Diplontic).',[
    ['HIGH','Algae Table (Chloro, Phaeo, Rhodophyceae)','~3 pgs','Memorize pigments, stored food (Floridean starch, Laminarin) & cell wall.'],
    ['HIGH','Bryophytes (Liverworts & Mosses) & Pteridophytes','~3 pgs','Gemmae in Marchantia; Heterospory in Selaginella & Salvinia.'],
    ['HIGH','Gymnosperms (Cycas, Pinus) & Endosperm Ploidy (n)','~2 pgs','Cycas coralloid roots (N2 fixation); Pinus mycorrhiza.']
  ]),
  mkCh('b24','bio',24,24,'Biology','Tier 2','4 Qs','None','Animal Kingdom','High forgetting risk — take it in small 2-page chunks & add examples to Recall.',[
    ['HIGH','Basis of Classification (Symmetry, Coelom, Notochord)','~3 pgs','Pseudocoelomate = Aschelminthes; Metamerism in Annelida/Arthropoda/Chordata.'],
    ['HIGH','Porifera, Coelenterata (Cnidaria) & Ctenophora','~2 pgs','Water canal (Porifera); Cnidoblasts; Bioluminescence & comb plates (Ctenophora).'],
    ['HIGH','Platyhelminthes, Aschelminthes & Annelida','~2 pgs','Flame cells (Platyhelminthes); Nephridia & closed circulation (Annelida).'],
    ['HIGH','Arthropoda, Mollusca, Echinodermata & Hemichordata','~3 pgs','Malpighian tubules; Radula; Water vascular system (Echinodermata).'],
    ['MED','Chordata Basics, Cyclostomata, Chondrichthyes & Osteichthyes','~2 pgs','Cyclostomata jawless; Cartilaginous fishes lack swim bladder.'],
    ['MED','Amphibia, Reptilia, Aves & Mammalia','~2 pgs','Pneumatic bones & crop/gizzard in Aves; 4-chambered heart in Crocodiles.']
  ]),
  mkCh('b25','bio',25,25,'Biology','Tier 2','3 Qs','None','Morphology of Flowering Plants','NMC ADDITION: Besides Solanaceae, MUST learn brief features of Malvaceae, Cruciferae, Leguminosae, Compositae & Gramineae!',[
    ['HIGH','Root, Stem & Leaf Modifications','~3 pgs','Pneumatophores (Rhizophora); Phylloclade (Opuntia); Phyllode (Australian acacia).'],
    ['HIGH','Inflorescence (Racemose/Cymose) & Flower Symmetry/Ovary','~2 pgs','Hypogynous, Perigynous (Plum/Rose/Peach), Epigynous (Guava/Cucumber).'],
    ['HIGH','Aestivation, Placentation, Fruit & Seed (Monocot/Dicot)','~3 pgs','Vexillary aestivation = Pea/Bean; Basal placentation = Sunflower/Marigold.'],
    ['HIGH','Solanaceae + Malvaceae & Cruciferae (NMC Extra Families!)','~3 pgs','Cruciferae: tetradynamous stamens, siliqua; Malvaceae: monadelphous, epicalyx.'],
    ['HIGH','Leguminosae, Compositae & Gramineae (NMC Extra Families!)','~3 pgs','Compositae: capitulum, syngenecious; Gramineae: caryopsis, versatile anthers.']
  ]),
  mkCh('b26','bio',26,26,'Biology','Tier 2','2 Qs','None','Anatomy of Flowering Plants','Updated NCERT removed Secondary Growth — much shorter now!',[
    ['HIGH','Tissue Systems (Epidermal, Ground, Vascular Bundles)','~2 pgs','Open vs closed, radial vs conjoint collateral bundles; Stomatal apparatus.'],
    ['HIGH','Dicot vs Monocot Root, Stem & Leaf Anatomy','~3 pgs','Monocot stem = scattered closed bundles; Bulliform cells in grasses.']
  ]),
  mkCh('b27','bio',27,27,'Biology','Tier 2','3 Qs','None','Structural Organisation in Animals','NMC ALERT: Frog + Animal Tissues + brief Cockroach. Earthworm is DELETED!',[
    ['HIGH','Animal Tissues: Epithelial & Connective Tissues','~3 pgs','Tight, Adhering & Gap junctions; Areolar, Adipose, Bone, Cartilage, Blood.'],
    ['HIGH','Animal Tissues: Muscular & Neural Tissues','~2 pgs','Skeletal (striated), Smooth (unstriated), Cardiac (intercalated discs).'],
    ['HIGH','Frog Morphology & Organ Systems (Digestive to Nervous)','~3 pgs','Frog has 3-chambered heart, nucleated RBCs & renal/hepatic portal systems.'],
    ['MED','Brief Cockroach Anatomy (NMC Syllabus Recap)','~2 pgs','Malpighian tubules, 13-chambered heart & mosaic vision (ommatidia).']
  ]),
  mkCh('b28','bio',28,28,'Biology','Tier 2','3 Qs','None','Photosynthesis in Higher Plants','Remember ATP count: C3 = 18 ATP; C4 = 30 ATP per glucose.',[
    ['HIGH','Early Experiments, Pigments & Light Reaction (Z-Scheme)','~3 pgs','Chlorophyll a chief pigment; PS II (P680) & PS I (P700).'],
    ['HIGH','Cyclic vs Non-Cyclic Photophosphorylation & Chemiosmosis','~2 pgs','Proton gradient builds inside thylakoid lumen; CF0-CF1 ATP synthase.'],
    ['HIGH','C3 (Calvin Cycle) vs C4 (Kranz Anatomy) & Photorespiration','~3 pgs','C4 plants lack photorespiration (PEPcase in mesophyll); 30 ATP per glucose.']
  ]),
  mkCh('b29','bio',29,29,'Biology','Tier 2','2 Qs','None','Respiration in Plants','Focus on Glycolysis net yield, Krebs enzymes & RQ values.',[
    ['HIGH','Glycolysis (EMP Pathway) & Fermentation','~3 pgs','Glycolysis = cytoplasm (net 2 ATP, 2 NADH); <7% energy in fermentation.'],
    ['HIGH','Link Reaction & Krebs Cycle (TCA)','~2 pgs','Mitochondrial matrix; Succinate dehydrogenase on inner membrane.'],
    ['HIGH','ETS (Complexes I–V), Amphibolic Pathway & RQ Values','~3 pgs','RQ: Carbs=1, Fats=0.7, Proteins=0.9, Organic acids >1.']
  ]),
  mkCh('b30','bio',30,30,'Biology','Tier 2','2 Qs','None','Plant Growth and Development','NMC DELETED: Skip Photoperiodism, Vernalisation & Seed Dormancy!',[
    ['HIGH','Growth Phases, Arithmetic/Geometric & Plasticity','~2 pgs','Heterophylly in Cotton, Coriander, Larkspur & Buttercup.'],
    ['HIGH','5 PGRs Exact Functions (Auxin, GA, Cytokinin, C2H4, ABA)','~3 pgs','ABA = stress hormone; Ethylene = fruit ripening; GA = bolting & malting.']
  ]),
  mkCh('b31','bio',31,31,'Biology','Tier 2','3 Qs','Low','Evolution','Memorize Homologous vs Analogous examples & Human Evolution cranial capacities.',[
    ['HIGH','Origin of Life (Miller-Urey 800°C) & Evidences of Evolution','~3 pgs','Homologous (divergent) vs Analogous (convergent); Industrial melanism.'],
    ['HIGH','Adaptive Radiation, Darwinism & Hardy-Weinberg Principle','~3 pgs','p² + 2pq + q² = 1; 5 factors disturb equilibrium (Founder effect).'],
    ['HIGH','Brief Account of Evolution & Human Evolution Timeline','~2 pgs','Homo habilis (650–800cc), erectus (900cc), Neanderthal (1400cc).']
  ]),
  mkCh('b32','bio',32,32,'Biology','Tier 2','2 Qs','None','Microbes in Human Welfare','Easy 1-hour score! Make a quick Microbe → Product table.',[
    ['HIGH','Household, Industrial Products & Bioactive Molecules','~3 pgs','Cyclosporin A (Trichoderma), Statins (Monascus), Streptokinase.'],
    ['HIGH','Sewage Treatment (BOD), Biogas & Biocontrol/Biofertilisers','~3 pgs','Methanobacterium; Baculoviruses (Nucleopolyhedrovirus) & Glomus mycorrhiza.']
  ]),

  // ==================== TIER 2: CHEMISTRY (5) ====================
  mkCh('c13','chem',13,13,'Chemistry','Tier 2','2 Qs','Low','Redox & Practical Chemistry','NMC ADDITION: Practical Chemistry (Salt Analysis & Organic Tests) is in syllabus!',[
    ['HIGH','Oxidation Numbers, Disproportionation & Balancing','~2 pgs','Exceptions: CrO5 (+6), H2SO5 (+6), Br3O8; P4/Cl2 disproportionation.'],
    ['HIGH','Electrochemical Series & Standard Electrode Potential Trends','~2 pgs','Strongest reducing agent Li; strongest oxidising agent F2.'],
    ['HIGH','Practical Chem: Salt Analysis, Flame & Functional Group Tests (NMC!)','~3 pgs','Brown ring (NO3-), Chromyl chloride (Cl-), Tollen/Lucas/Carbylamine.']
  ]),
  mkCh('c14','chem',14,14,'Chemistry','Tier 2','2 Qs','Low','Structure of Atom','Overlaps with Physics Atoms & Dual Nature — study once, score twice!',[
    ['HIGH','Bohr Model Formulas & Hydrogen Spectrum','~2 pgs','r_n = 0.529 n²/Z Å; E_n = -13.6 Z²/n² eV.'],
    ['HIGH','de Broglie, Heisenberg Uncertainty & Quantum Numbers (n,l,m,s)','~3 pgs','Radial nodes = n - l - 1; Angular nodes = l; Total = n - 1.'],
    ['HIGH','Orbital Shapes, Aufbau, Pauli & Hund Rules','~2 pgs','Electronic config of Cr (3d5 4s1) & Cu (3d10 4s1); Exchange energy.']
  ]),
  mkCh('c15','chem',15,15,'Chemistry','Tier 2','2 Qs','Low','Some Basic Concepts of Chemistry','Keep calculations simple; skip lengthy multi-step stoichiometry.',[
    ['HIGH','Mole Concept, Empirical Formula & Limiting Reagent','~3 pgs','1 mole = 6.022×10²³; 22.4 L at STP.'],
    ['HIGH','Concentration Terms (Molarity, Molality, Mole Fraction)','~2 pgs','Molality (m) & Mole fraction are temperature independent!']
  ]),
  mkCh('c16','chem',16,16,'Chemistry','Tier 2','2 Qs','Low','Solutions','Focus on Raoult deviations & direct van’t Hoff factor (i) formulas.',[
    ['HIGH','Henry Law, Raoult Law & Ideal vs Non-Ideal (+ve/-ve Deviations)','~3 pgs','Minimum boiling azeotrope (+ve dev, Ethanol+Water); Maximum (-ve, HNO3+Water).'],
    ['HIGH','Colligative Properties & van’t Hoff Factor (i)','~3 pgs','π = iCRT; ΔTf = i Kf m; ΔTb = i Kb m.']
  ]),
  mkCh('c17','chem',17,17,'Chemistry','Tier 2','2 Qs','Low','Chemical Kinetics','Very light math — First-order t1/2 = 0.693/k is tested almost every year.',[
    ['HIGH','Rate of Reaction, Order vs Molecularity & Zero/First Order','~3 pgs','First-order t1/2 = 0.693/k is independent of initial concentration!'],
    ['HIGH','Arrhenius Equation (k = Ae^-Ea/RT), Graphs & Collision Theory','~2 pgs','Slope of ln k vs 1/T is -Ea/R; Catalyst lowers Ea.']
  ]),

  // ==================== TIER 2: PHYSICS (7) ====================
  mkCh('p11','phys',11,11,'Physics','Tier 2','3 Qs','Med','Ray Optics & Optical Instruments','NMC DELETED: Skip Dispersion/Rainbow & Scattering of Light.',[
    ['HIGH','Reflection, Mirror Formula & Refraction / TIR (sin C = 1/μ)','~3 pgs','Apparent depth = d/μ; Optical fibre works on TIR.'],
    ['HIGH','Lens Maker Formula, Thin Lenses in Contact & Power','~3 pgs','P = P1 + P2; Cutting lens horizontally vs vertically.'],
    ['MED','Prism Formula (Minimum Deviation) & Microscope/Telescope','~3 pgs','Learn direct magnification formulas for normal & near-point adjustment.']
  ]),
  mkCh('p12','phys',12,12,'Physics','Tier 2','2 Qs','Med','Electrostatic Potential & Capacitance','Dielectric insertion (battery connected vs disconnected) is a favorite MCQ.',[
    ['HIGH','Electric Potential, Equipotential Surfaces & Dipole Potential','~2 pgs','E is perpendicular to equipotential surface; V_equatorial = 0.'],
    ['HIGH','Parallel Plate Capacitor (ε0A/d), Combos & Dielectric Insertion','~3 pgs','Battery connected → V constant; disconnected → Q constant.']
  ]),
  mkCh('p13','phys',13,13,'Physics','Tier 2','2 Qs','Med','Electric Charges & Fields','Memorize the 3 Gauss Law formulas — low math, high return.',[
    ['HIGH','Coulomb Law, Electric Field Lines & Dipole Torque/Field','~2 pgs','Axial dipole field = 2 × Equatorial dipole field; τ = p × E.'],
    ['HIGH','Electric Flux & Gauss Law (Wire, Sheet σ/2ε0, Spherical Shell)','~3 pgs','Inside uniformly charged shell E = 0; Flux = q_in / ε0.']
  ]),
  mkCh('p14','phys',14,14,'Physics','Tier 2','3 Qs','Low','Moving Charges & Magnetism + Matter','NMC DELETED: Skip Cyclotron & Earth’s Magnetism (Dip/Declination)!',[
    ['HIGH','Biot-Savart Law (Loop/Wire Field) & Ampere Circuital Law','~3 pgs','B at centre of circular loop = μ0I / 2R; Solenoid B = μ0nI.'],
    ['HIGH','Force on Moving Charge (qvB sinθ), Parallel Wires & Galvanometer','~3 pgs','Same direction currents attract; Ammeter (low shunt) vs Voltmeter (high series R).'],
    ['HIGH','Dia / Para / Ferromagnetic Materials Table (Pure Theory!)','~2 pgs','Susceptibility χ: Dia (-ve, small), Para (+ve, small), Ferro (+ve, very large).']
  ]),
  mkCh('p15','phys',15,15,'Physics','Tier 2','2 Qs','Med','Work, Energy and Power','Work-Energy theorem solves 70% of mechanics Qs without vectors.',[
    ['HIGH','Work Done, Work-Energy Theorem (W=ΔK) & Spring ½kx²','~3 pgs','P = F·v = W/t; Conservative vs non-conservative forces.'],
    ['MED','Vertical Circular Motion & Elastic/Inelastic Collisions','~2 pgs','Equal mass elastic head-on collision swaps velocities; v_min at bottom = √5gR.']
  ]),
  mkCh('p16','phys',16,16,'Physics','Tier 2','2 Qs','Med','Motion in Straight Line & Plane','Master v-t graph area & the 3 Projectile formulas (T, H, R).',[
    ['HIGH','Motion in 1D: Equations, v-t / x-t Graphs & Free Fall','~3 pgs','Area under v-t = displacement; Galileo odd-number ratio 1:3:5.'],
    ['HIGH','Projectile Motion (T, H, R) & Relative Velocity / River-Boat','~3 pgs','Max range occurs at 45° (R_max = u²/g); Equal range at θ & 90°-θ.']
  ]),
  mkCh('p17','phys',17,17,'Physics','Tier 2','2 Qs','Med','Laws of Motion','Stick to simple friction & single-pulley PYQs; skip multi-wedge setups.',[
    ['HIGH','Newton 3 Laws, Impulse (Δp) & Conservation of Momentum','~2 pgs','F = dp/dt; Recoil of gun & rocket propulsion basics.'],
    ['HIGH','Friction (Static/Kinetic), Inclined Plane & Banking of Roads','~3 pgs','Angle of repose tanθ = μ_s; Safe banking v = √(Rg tanθ).']
  ]),

  // ==================== TIER 3: SKIP UNTIL 400+ (6 MATH-HEAVY) ====================
  mkCh('c18','chem',18,18,'Chemistry','Tier 3','2 Qs','High (Skip)','Electrochemistry','Selective Theory/Formula Only (350+ Strategy): Skip heavy Nernst log math until mocks cross 400+.',[
    ['HIGH','Selective Theory/Formula Only (350+ Strategy): Kohlrausch & Conductance','~2 pgs','κ decreases on dilution; Λm increases on dilution; Λ°m = λ°+ + λ°-.'],
    ['HIGH','Selective Theory/Formula Only (350+ Strategy): Faraday Laws & Batteries','~2 pgs','1 Faraday = 96500 C; Fuel cell & Rusting prevention basics.']
  ],'selective-350'),
  mkCh('c19','chem',19,19,'Chemistry','Tier 3','2 Qs','High (Skip)','Chemical Thermodynamics','Selective Theory/Formula Only (350+ Strategy): Do ΔG = ΔH - TΔS spontaneity table & Hess basics.',[
    ['HIGH','Selective Theory/Formula Only (350+ Strategy): Intensive/Extensive & First Law','~2 pgs','Intensive (T, P, density, molarity) vs Extensive (m, V, H, G, S).'],
    ['HIGH','Selective Theory/Formula Only (350+ Strategy): ΔG = ΔH - TΔS Spontaneity Table','~2 pgs','ΔH < 0 and ΔS > 0 is spontaneous at all temperatures.']
  ],'selective-350'),
  mkCh('c20','chem',20,20,'Chemistry','Tier 3','3 Qs','High (Skip)','Equilibrium (Chemical & Ionic)','Selective Theory/Formula Only (350+ Strategy): Skip complex pH/buffer log math until 400+.',[
    ['HIGH','Selective Theory/Formula Only (350+ Strategy): Le Chatelier & Kp = Kc(RT)^Δng','~2 pgs','Pure conceptual shifts (P, T, catalyst has no effect on K) — zero log math!'],
    ['HIGH','Selective Theory/Formula Only (350+ Strategy): Conjugate Acids/Bases & Ksp Basics','~2 pgs','Bronsted-Lowry, Lewis acids/bases & simple Ksp = S² / 4S³.']
  ],'selective-350'),
  mkCh('p18','phys',18,18,'Physics','Tier 3','2 Qs','High (Skip)','Rotational Motion','Selective Formula Only & NMC DELETED: Rolling Motion is DELETED!',[
    ['HIGH','Selective Formula Only: Centre of Mass & Moment of Inertia Table','~2 pgs','Ring MR², Disc ½MR², Solid Sphere 2/5 MR², Rod ML²/12; Parallel/Perpendicular axes.'],
    ['HIGH','Selective Formula Only: Torque (τ = Iα) & Angular Momentum Conservation','~2 pgs','L = Iω = constant when external torque τ = 0.']
  ],'selective-350'),
  mkCh('p19','phys',19,19,'Physics','Tier 3','3 Qs','High (Skip)','EMI, AC & Wave Optics','Selective Formula Only & NMC DELETED: Skip LC Oscillations!',[
    ['HIGH','Selective Formula Only: Faraday/Lenz Law, Self Inductance & Transformer','~2 pgs','e = -dΦ/dt; Transformer Vs/Vp = Ns/Np; Eddy currents basics.'],
    ['HIGH','Selective Formula Only: LCR Resonance, Power Factor & YDSE Fringe Width','~2 pgs','Resonance f = 1/(2π√LC); β = λD/d; Brewster law tan i_p = μ.']
  ],'selective-350'),
  mkCh('p20','phys',20,20,'Physics','Tier 3','3 Qs','High (Skip)','Oscillations, Waves & Mech Properties','Selective Formula Only & NMC DELETED: Skip Doppler Effect, Poisson Ratio & Reynolds Number!',[
    ['HIGH','Selective Formula Only: SHM Pendulum/Spring Period & Energy','~2 pgs','T = 2π√(l/g) and T = 2π√(m/k); KE/PE max positions.'],
    ['HIGH','Selective Formula Only: Beats (|f1-f2|), Organ Pipes & Bernoulli/Viscosity','~2 pgs','Closed pipe odd harmonics (1:3:5); Open pipe all harmonics (1:2:3).']
  ],'selective-350')
];

export const DELETED_SYLLABUS = [
  {
    subject: 'Biology',
    summary: '6 Full Chapters Deleted + In-Chapter Removals',
    chapters: 'Transport in Plants, Mineral Nutrition, Digestion & Absorption, Reproduction in Organisms, Strategies for Enhancement in Food Production, Environmental Issues.',
    topics: 'Also deleted inside chapters: Taxonomic Aids, Angiosperm Life Cycles, Photoperiodism & Vernalisation, Reflex Action, Human Eye & Ear, Earthworm, Ecological Succession & Nutrient Cycles.'
  },
  {
    subject: 'Chemistry',
    summary: '9 Full Chapters Deleted + In-Chapter Removals',
    chapters: 'States of Matter, Hydrogen, s-Block Elements, Solid State, Surface Chemistry, General Principles of Metallurgy, Polymers, Environmental Chemistry, Chemistry in Everyday Life.',
    topics: 'Also skip p-Block industrial compounds like Borax, Silicones, and Ostwald process.'
  },
  {
    subject: 'Physics',
    summary: 'Major Deleted Topics',
    chapters: 'No full chapters deleted, but major sub-topics removed.',
    topics: 'Carnot Engine, Heat Engines & Refrigerators, Potentiometer, Carbon Resistor Colour Code, Transistors & Oscillators, Radioactivity & Half-Life Decay Law, Geostationary Satellites, Doppler Effect, Davisson-Germer, Cyclotron, Earth’s Magnetism, Rolling Motion, LC Oscillations.'
  }
];

export const STARTER_CARDS = [
  { id: 'sc1', subject: 'Biology', chapterId: 'bio-25', front: '5 NMC Extra Plant Families besides Solanaceae?', back: 'Malvaceae, Cruciferae (Brassicaceae), Leguminosae (Fabaceae), Compositae (Asteraceae), Gramineae (Poaceae).' },
  { id: 'sc2', subject: 'Biology', chapterId: 'bio-07', front: '6 Enzyme Classes in EC order (NMC Addition)?', back: 'OTHLIL:\n1. Oxidoreductases 2. Transferases 3. Hydrolases\n4. Lyases 5. Isomerases 6. Ligases' },
  { id: 'sc3', subject: 'Biology', chapterId: 'bio-05', front: 'Prophase-I 5 substages in order + Crossing Over stage?', back: 'Leptotene → Zygotene (Synapsis) → Pachytene (Crossing Over via Recombinase) → Diplotene (Chiasmata) → Diakinesis.' },
  { id: 'sc4', subject: 'Biology', chapterId: 'bio-01', front: 'Lac Operon: Inducer & z, y, a genes?', back: 'Inducer: Lactose.\nz → β-galactosidase, y → Permease, a → Transacetylase.' },
  { id: 'sc5', subject: 'Chemistry', chapterId: 'chem-01', front: 'VSEPR Shapes of SF4, ClF3, XeF4?', back: 'SF4 → See-Saw\nClF3 → T-shaped\nXeF4 → Square Planar' },
  { id: 'sc6', subject: 'Chemistry', chapterId: 'chem-11', front: 'Aqueous basicity order of Methyl vs Ethyl Amines?', back: 'Methyl: 213 (2° > 1° > 3°)\nEthyl: 231 (2° > 3° > 1°)' },
  { id: 'sc7', subject: 'Physics', chapterId: 'phys-01', front: 'Universal Logic Gates & quick NAND trick?', back: 'Universal: NAND & NOR.\nNAND output is 0 ONLY when both inputs are 1.' },
  { id: 'sc8', subject: 'Physics', chapterId: 'phys-09', front: '6 Deleted Physics Topics to SKIP (NMC)?', back: '1. Carnot Engine/Heat Engines 2. Potentiometer\n3. Transistors 4. Radioactivity/Half-life\n5. Doppler Effect 6. Rolling Motion' }
];

export const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
export const ALL_CHUNKS = CHAPTERS.flatMap(c => c.chunks);
export const CHUNK_MAP = Object.fromEntries(ALL_CHUNKS.map(k => [k.chunkId, k]));
