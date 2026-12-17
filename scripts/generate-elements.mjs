import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/elements.json');

const CAT = {
  am: 'alkali-metal',
  ae: 'alkaline-earth-metal',
  tm: 'transition-metal',
  pt: 'post-transition-metal',
  ml: 'metalloid',
  rn: 'reactive-nonmetal',
  ng: 'noble-gas',
  ln: 'lanthanide',
  ac: 'actinide',
};

const VB = {
  mg: 'main-group',
  ds: 'd-plus-s',
  fd: 'outer-s-filled-d',
  fb: 'f-block-convention',
};

const PHASE = {
  s: 'solid',
  l: 'liquid',
  g: 'gas',
  u: 'unknown',
};

// Placement & chemistry notes for key edge cases
const NOTES = {
  1: 'Placed above Group 1 for its 1s¹ configuration, though chemically it behaves as a nonmetal.',
  2: 's-block element placed in Group 18 for its full valence shell. Does not solidify at 1 atm pressure.',
  6: 'At 1 atm, graphite sublimes rather than melting sharply; ~3823 K reflects the triple-point region.',
  24: 'Aufbau exception: half-filled 3d⁵ 4s¹ gives extra stability over 3d⁴ 4s².',
  29: 'Aufbau exception: filled 3d¹⁰ gives extra stability, leaving one 4s electron.',
  33: 'Sublimes at ~887 K at 1 atm; 1090 K is the melting/triple point under elevated pressure.',
  46: 'Aufbau exception: filled 4d¹⁰ leaves the 5s subshell completely empty (shells end in 18).',
  57: 'Shown in the Lanthanide row by La–Ac convention; ground state has no 4f electrons ([Xe] 5d¹ 6s²).',
  79: 'Relativistic stabilization of 6s gives gold its yellow color and chemical nobility.',
  80: 'Relativistic stabilization of 6s² weakens metallic bonding, making Hg liquid at room temperature.',
  89: 'Shown in the Actinide row by La–Ac convention; ground state has no 5f electrons ([Rn] 6d¹ 7s²).',
  94: '8 electrons occupy 5f⁶ 7s², though common oxidation states are +3 to +6.',
  103: 'Relativistic effects favor 7p¹ over 6d¹ in the ground state ([Rn] 5f¹⁴ 7s² 7p¹).',
  118: 'Chemical properties are unmeasured; predicted relativistic effects blur classic noble-gas behavior.',
};

// flags: r = radioactive, i = mass is most stable isotope ([mass]), e = config exception, p = predicted category
// [z, sym, name, mass, block, cat, cfg, shells, val, vb, en, rPm, ieKj, mpK, bpK, phase, ox, use, flags]
const ROWS = [
  // Period 1
  [1, 'H', 'Hydrogen', 1.008, 's', 'rn', '1s¹', [1], 1, 'mg', 2.2, 31, 1312.0, 13.99, 20.27, 'g', [-1, 1], 'Clean fuel cells, ammonia fertilizer synthesis, and stars.', ''],
  [2, 'He', 'Helium', 4.0026, 's', 'ng', '1s²', [2], 2, 'mg', null, 28, 2372.3, null, 4.22, 'g', [0], 'MRI cryogenics, weather balloons, and welding shielding gas.', ''],

  // Period 2
  [3, 'Li', 'Lithium', 6.94, 's', 'am', '[He] 2s¹', [2, 1], 1, 'mg', 0.98, 128, 520.2, 453.65, 1603, 's', [1], 'Rechargeable EV/phone batteries and lightweight alloys.', ''],
  [4, 'Be', 'Beryllium', 9.0122, 's', 'ae', '[He] 2s²', [2, 2], 2, 'mg', 1.57, 96, 899.5, 1560, 2742, 's', [2], 'X-ray windows, aerospace alloys, and space telescope mirrors.', ''],
  [5, 'B', 'Boron', 10.81, 'p', 'ml', '[He] 2s² 2p¹', [2, 3], 3, 'mg', 2.04, 84, 800.6, 2349, 4200, 's', [3], 'Borosilicate lab glass, fiberglass, and semiconductor doping.', ''],
  [6, 'C', 'Carbon', 12.011, 'p', 'rn', '[He] 2s² 2p²', [2, 4], 4, 'mg', 2.55, 76, 1086.5, 3823, 4098, 's', [-4, -2, 2, 4], 'Backbone of organic life, steel, graphite, and carbon fiber.', ''],
  [7, 'N', 'Nitrogen', 14.007, 'p', 'rn', '[He] 2s² 2p³', [2, 5], 5, 'mg', 3.04, 71, 1402.3, 63.15, 77.36, 'g', [-3, 3, 5], '78% of Earth air, fertilizers, proteins, and liquid coolant.', ''],
  [8, 'O', 'Oxygen', 15.999, 'p', 'rn', '[He] 2s² 2p⁴', [2, 6], 6, 'mg', 3.44, 66, 1313.9, 54.36, 90.2, 'g', [-2, -1], 'Respiration, water, combustion, and steelmaking.', ''],
  [9, 'F', 'Fluorine', 18.998, 'p', 'rn', '[He] 2s² 2p⁵', [2, 7], 7, 'mg', 3.98, 57, 1681.0, 53.48, 85.03, 'g', [-1], 'Toothpaste fluoride, PTFE non-stick coatings, and refrigerants.', ''],
  [10, 'Ne', 'Neon', 20.18, 'p', 'ng', '[He] 2s² 2p⁶', [2, 8], 8, 'mg', null, 58, 2080.7, 24.56, 27.1, 'g', [0], 'Glowing discharge signs, lasers, and cryogenic refrigeration.', ''],

  // Period 3
  [11, 'Na', 'Sodium', 22.99, 's', 'am', '[Ne] 3s¹', [2, 8, 1], 1, 'mg', 0.93, 166, 495.8, 370.94, 1156.09, 's', [1], 'Table salt (NaCl), street lamps, and nerve impulse signaling.', ''],
  [12, 'Mg', 'Magnesium', 24.305, 's', 'ae', '[Ne] 3s²', [2, 8, 2], 2, 'mg', 1.31, 141, 737.7, 923, 1363, 's', [2], 'Chlorophyll in plants, fireworks, and ultralight alloys.', ''],
  [13, 'Al', 'Aluminium', 26.982, 'p', 'pt', '[Ne] 3s² 3p¹', [2, 8, 3], 3, 'mg', 1.61, 121, 577.5, 933.47, 2743, 's', [3], 'Aircraft frames, beverage cans, foil, and power lines.', ''],
  [14, 'Si', 'Silicon', 28.085, 'p', 'ml', '[Ne] 3s² 3p²', [2, 8, 4], 4, 'mg', 1.9, 111, 786.5, 1687, 3538, 's', [-4, 4], 'Computer chips, solar cells, glass, and silicone seals.', ''],
  [15, 'P', 'Phosphorus', 30.974, 'p', 'rn', '[Ne] 3s² 3p³', [2, 8, 5], 5, 'mg', 2.19, 107, 1011.8, 317.3, 553.7, 's', [-3, 3, 5], 'DNA/ATP molecules, fertilizers, and match striker strips.', ''],
  [16, 'S', 'Sulfur', 32.06, 'p', 'rn', '[Ne] 3s² 3p⁴', [2, 8, 6], 6, 'mg', 2.58, 105, 999.6, 388.36, 717.8, 's', [-2, 4, 6], 'Sulfuric acid, vulcanized rubber, and amino acids.', ''],
  [17, 'Cl', 'Chlorine', 35.45, 'p', 'rn', '[Ne] 3s² 3p⁵', [2, 8, 7], 7, 'mg', 3.16, 102, 1251.2, 171.6, 239.11, 'g', [-1, 1, 5, 7], 'Water disinfection, PVC plastics, and bleach synthesis.', ''],
  [18, 'Ar', 'Argon', 39.948, 'p', 'ng', '[Ne] 3s² 3p⁶', [2, 8, 8], 8, 'mg', null, 106, 1520.6, 83.81, 87.3, 'g', [0], 'Arc-welding shield gas and insulating double-pane windows.', ''],

  // Period 4
  [19, 'K', 'Potassium', 39.098, 's', 'am', '[Ar] 4s¹', [2, 8, 8, 1], 1, 'mg', 0.82, 203, 418.8, 336.7, 1032, 's', [1], 'Plant fertilizers, cell ion balance, and soap manufacturing.', ''],
  [20, 'Ca', 'Calcium', 40.078, 's', 'ae', '[Ar] 4s²', [2, 8, 8, 2], 2, 'mg', 1.0, 176, 589.8, 1115, 1757, 's', [2], 'Bones, teeth, limestone, cement, and muscle contraction.', ''],
  [21, 'Sc', 'Scandium', 44.956, 'd', 'tm', '[Ar] 3d¹ 4s²', [2, 8, 9, 2], 3, 'ds', 1.36, 170, 633.1, 1814, 3109, 's', [3], 'High-strength bicycle frames, aerospace parts, and stadium lamps.', ''],
  [22, 'Ti', 'Titanium', 47.867, 'd', 'tm', '[Ar] 3d² 4s²', [2, 8, 10, 2], 4, 'ds', 1.54, 160, 658.8, 1941, 3560, 's', [2, 3, 4], 'Medical implants, jet engines, and bright white TiO₂ pigment.', ''],
  [23, 'V', 'Vanadium', 50.942, 'd', 'tm', '[Ar] 3d³ 4s²', [2, 8, 11, 2], 5, 'ds', 1.63, 153, 650.9, 2183, 3680, 's', [2, 3, 4, 5], 'Tough tool/spring steel alloys and grid flow batteries.', ''],
  [24, 'Cr', 'Chromium', 51.996, 'd', 'tm', '[Ar] 3d⁵ 4s¹', [2, 8, 13, 1], 6, 'ds', 1.66, 139, 652.9, 2180, 2944, 's', [2, 3, 6], 'Stainless steel corrosion resistance and chrome plating.', 'e'],
  [25, 'Mn', 'Manganese', 54.938, 'd', 'tm', '[Ar] 3d⁵ 4s²', [2, 8, 13, 2], 7, 'ds', 1.55, 139, 717.3, 1519, 2334, 's', [2, 4, 7], 'Impact-resistant steel rails, dry-cell batteries, and glassmaking.', ''],
  [26, 'Fe', 'Iron', 55.845, 'd', 'tm', '[Ar] 3d⁶ 4s²', [2, 8, 14, 2], 8, 'ds', 1.83, 132, 762.5, 1811, 3134, 's', [2, 3], 'Steel structures, permanent magnets, and blood hemoglobin.', ''],
  [27, 'Co', 'Cobalt', 58.933, 'd', 'tm', '[Ar] 3d⁷ 4s²', [2, 8, 15, 2], 9, 'ds', 1.88, 126, 760.4, 1768, 3200, 's', [2, 3], 'Lithium-ion cathodes, jet superalloys, and deep-blue pigment.', ''],
  [28, 'Ni', 'Nickel', 58.693, 'd', 'tm', '[Ar] 3d⁸ 4s²', [2, 8, 16, 2], 10, 'ds', 1.91, 124, 737.1, 1728, 3186, 's', [2], 'Stainless steel, coins, rechargeable batteries, and catalysts.', ''],
  [29, 'Cu', 'Copper', 63.546, 'd', 'tm', '[Ar] 3d¹⁰ 4s¹', [2, 8, 18, 1], 11, 'ds', 1.9, 132, 745.5, 1357.77, 2835, 's', [1, 2], 'Electrical wiring, motors, plumbing, and brass/bronze alloys.', 'e'],
  [30, 'Zn', 'Zinc', 65.38, 'd', 'tm', '[Ar] 3d¹⁰ 4s²', [2, 8, 18, 2], 2, 'fd', 1.65, 122, 906.4, 692.68, 1180, 's', [2], 'Galvanizing steel against rust, brass alloys, and sunscreens.', ''],
  [31, 'Ga', 'Gallium', 69.723, 'p', 'pt', '[Ar] 3d¹⁰ 4s² 4p¹', [2, 8, 18, 3], 3, 'mg', 1.81, 122, 578.8, 302.91, 2673, 's', [3], 'LEDs, 5G RF chips (GaN/GaAs), and low-melting metal demos.', ''],
  [32, 'Ge', 'Germanium', 72.63, 'p', 'ml', '[Ar] 3d¹⁰ 4s² 4p²', [2, 8, 18, 4], 4, 'mg', 2.01, 120, 762.2, 1211.4, 3106, 's', [2, 4], 'Fiber-optic cores, infrared night-vision optics, and transistors.', ''],
  [33, 'As', 'Arsenic', 74.922, 'p', 'ml', '[Ar] 3d¹⁰ 4s² 4p³', [2, 8, 18, 5], 5, 'mg', 2.18, 119, 947.0, 1090, 887, 's', [-3, 3, 5], 'GaAs high-speed electronics and specialized wood preservatives.', ''],
  [34, 'Se', 'Selenium', 78.971, 'p', 'rn', '[Ar] 3d¹⁰ 4s² 4p⁴', [2, 8, 18, 6], 6, 'mg', 2.55, 120, 941.0, 494, 958, 's', [-2, 4, 6], 'Glass decolorizing, solar panels, and trace dietary enzymes.', ''],
  [35, 'Br', 'Bromine', 79.904, 'p', 'rn', '[Ar] 3d¹⁰ 4s² 4p⁵', [2, 8, 18, 7], 7, 'mg', 2.96, 120, 1139.9, 265.8, 332.0, 'l', [-1, 1, 5], 'Flame retardants, pool sanitizers, and drilling fluids.', ''],
  [36, 'Kr', 'Krypton', 83.798, 'p', 'ng', '[Ar] 3d¹⁰ 4s² 4p⁶', [2, 8, 18, 8], 8, 'mg', 3.0, 116, 1350.8, 115.78, 119.93, 'g', [0, 2], 'High-speed photography flashes and ion satellite thrusters.', ''],

  // Period 5
  [37, 'Rb', 'Rubidium', 85.468, 's', 'am', '[Kr] 5s¹', [2, 8, 18, 8, 1], 1, 'mg', 0.82, 220, 403.0, 312.45, 961, 's', [1], 'GPS atomic clocks, laser-cooling traps, and night-vision tubes.', ''],
  [38, 'Sr', 'Strontium', 87.62, 's', 'ae', '[Kr] 5s²', [2, 8, 18, 8, 2], 2, 'mg', 0.95, 195, 549.5, 1050, 1650, 's', [2], 'Bright red fireworks/flares and optical atomic clocks.', ''],
  [39, 'Y', 'Yttrium', 88.906, 'd', 'tm', '[Kr] 4d¹ 5s²', [2, 8, 18, 9, 2], 3, 'ds', 1.22, 190, 600.0, 1799, 3609, 's', [3], 'YAG industrial lasers, LED phosphors, and superconductors.', ''],
  [40, 'Zr', 'Zirconium', 91.224, 'd', 'tm', '[Kr] 4d² 5s²', [2, 8, 18, 10, 2], 4, 'ds', 1.33, 175, 640.1, 2128, 4682, 's', [4], 'Nuclear fuel-rod cladding, dental crowns, and heat ceramics.', ''],
  [41, 'Nb', 'Niobium', 92.906, 'd', 'tm', '[Kr] 4d⁴ 5s¹', [2, 8, 18, 12, 1], 5, 'ds', 1.6, 164, 652.1, 2750, 5017, 's', [3, 5], 'MRI superconducting magnets, rocket nozzles, and steel alloys.', 'e'],
  [42, 'Mo', 'Molybdenum', 95.95, 'd', 'tm', '[Kr] 4d⁵ 5s¹', [2, 8, 18, 13, 1], 6, 'ds', 2.16, 154, 684.3, 2896, 4912, 's', [4, 6], 'High-heat alloy steels, lubricants (MoS₂), and catalysts.', 'e'],
  [43, 'Tc', 'Technetium', 98, 'd', 'tm', '[Kr] 4d⁵ 5s²', [2, 8, 18, 13, 2], 7, 'ds', 1.9, 147, 702.0, 2430, 4538, 's', [4, 7], 'Medical diagnostic imaging tracers (Tc-99m).', 'ri'],
  [44, 'Ru', 'Ruthenium', 101.07, 'd', 'tm', '[Kr] 4d⁷ 5s¹', [2, 8, 18, 15, 1], 8, 'ds', 2.2, 146, 710.2, 2607, 4423, 's', [3, 4, 8], 'Wear-proof electrical contacts and chemical synthesis catalysts.', 'e'],
  [45, 'Rh', 'Rhodium', 102.91, 'd', 'tm', '[Kr] 4d⁸ 5s¹', [2, 8, 18, 16, 1], 9, 'ds', 2.28, 142, 719.7, 2237, 3968, 's', [3], 'Automotive catalytic converters and jewelry plating.', 'e'],
  [46, 'Pd', 'Palladium', 106.42, 'd', 'tm', '[Kr] 4d¹⁰', [2, 8, 18, 18], 10, 'ds', 2.2, 139, 804.4, 1828.05, 3236, 's', [2, 4], 'Catalytic converters, hydrogen purification, and cross-coupling.', 'e'],
  [47, 'Ag', 'Silver', 107.87, 'd', 'tm', '[Kr] 4d¹⁰ 5s¹', [2, 8, 18, 18, 1], 11, 'ds', 1.93, 145, 731.0, 1234.93, 2435, 's', [1], 'Top electrical/thermal conductor, solar paste, and jewelry.', 'e'],
  [48, 'Cd', 'Cadmium', 112.41, 'd', 'tm', '[Kr] 4d¹⁰ 5s²', [2, 8, 18, 18, 2], 2, 'fd', 1.69, 144, 867.8, 594.22, 1040, 's', [2], 'CdTe thin-film solar panels and specialized industrial batteries.', ''],
  [49, 'In', 'Indium', 114.82, 'p', 'pt', '[Kr] 4d¹⁰ 5s² 5p¹', [2, 8, 18, 18, 3], 3, 'mg', 1.78, 142, 558.3, 429.75, 2345, 's', [3], 'Transparent touchscreens (ITO) and low-melting solders.', ''],
  [50, 'Sn', 'Tin', 118.71, 'p', 'pt', '[Kr] 4d¹⁰ 5s² 5p²', [2, 8, 18, 18, 4], 4, 'mg', 1.96, 139, 708.6, 505.08, 2875, 's', [2, 4], 'Lead-free circuit solder, bronze alloys, and tin-plated cans.', ''],
  [51, 'Sb', 'Antimony', 121.76, 'p', 'ml', '[Kr] 4d¹⁰ 5s² 5p³', [2, 8, 18, 18, 5], 5, 'mg', 2.05, 139, 834.0, 903.78, 1860, 's', [-3, 3, 5], 'Flame-retardant synergists and lead-acid battery grids.', ''],
  [52, 'Te', 'Tellurium', 127.6, 'p', 'ml', '[Kr] 4d¹⁰ 5s² 5p⁴', [2, 8, 18, 18, 6], 6, 'mg', 2.1, 138, 869.3, 722.66, 1261, 's', [-2, 4, 6], 'CdTe solar cells and thermoelectric cooling modules.', ''],
  [53, 'I', 'Iodine', 126.9, 'p', 'rn', '[Kr] 4d¹⁰ 5s² 5p⁵', [2, 8, 18, 18, 7], 7, 'mg', 2.66, 139, 1008.4, 386.85, 457.4, 's', [-1, 1, 5, 7], 'Antiseptic solutions, thyroid hormone, and LCD polarizers.', ''],
  [54, 'Xe', 'Xenon', 131.29, 'p', 'ng', '[Kr] 4d¹⁰ 5s² 5p⁶', [2, 8, 18, 18, 8], 8, 'mg', 2.6, 140, 1170.4, 161.4, 165.05, 'g', [0, 2, 4, 6], 'Spacecraft ion engines, cinema projectors, and anesthesia.', ''],

  // Period 6 (s-block)
  [55, 'Cs', 'Caesium', 132.91, 's', 'am', '[Xe] 6s¹', [2, 8, 18, 18, 8, 1], 1, 'mg', 0.79, 244, 375.7, 301.7, 944, 's', [1], 'Primary atomic clocks defining the SI second.', ''],
  [56, 'Ba', 'Barium', 137.33, 's', 'ae', '[Xe] 6s²', [2, 8, 18, 18, 8, 2], 2, 'mg', 0.89, 215, 502.9, 1000, 2118, 's', [2], 'Medical X-ray contrast drinks and green fireworks.', ''],

  // Lanthanides (57–71)
  [57, 'La', 'Lanthanum', 138.91, 'f', 'ln', '[Xe] 5d¹ 6s²', [2, 8, 18, 18, 9, 2], 3, 'fb', 1.1, 207, 538.1, 1193, 3737, 's', [3], 'High-index camera lenses and NiMH hybrid car batteries.', ''],
  [58, 'Ce', 'Cerium', 140.12, 'f', 'ln', '[Xe] 4f¹ 5d¹ 6s²', [2, 8, 18, 19, 9, 2], 4, 'fb', 1.12, 204, 534.4, 1068, 3716, 's', [3, 4], 'Precision glass polishing and lighter flint alloys.', 'e'],
  [59, 'Pr', 'Praseodymium', 140.91, 'f', 'ln', '[Xe] 4f³ 6s²', [2, 8, 18, 21, 8, 2], 3, 'fb', 1.13, 203, 527.0, 1208, 3793, 's', [3, 4], 'Aircraft engine magnets and glassblowers’ protective goggles.', ''],
  [60, 'Nd', 'Neodymium', 144.24, 'f', 'ln', '[Xe] 4f⁴ 6s²', [2, 8, 18, 22, 8, 2], 3, 'fb', 1.14, 201, 533.1, 1297, 3347, 's', [3], 'Super-strong permanent magnets in earbuds, EVs, and wind turbines.', ''],
  [61, 'Pm', 'Promethium', 145, 'f', 'ln', '[Xe] 4f⁵ 6s²', [2, 8, 18, 23, 8, 2], 3, 'fb', 1.13, 199, 540.0, 1315, 3273, 's', [3], 'Specialized nuclear micro-batteries and research sources.', 'ri'],
  [62, 'Sm', 'Samarium', 150.36, 'f', 'ln', '[Xe] 4f⁶ 6s²', [2, 8, 18, 24, 8, 2], 3, 'fb', 1.17, 198, 544.5, 1345, 2067, 's', [2, 3], 'High-temperature samarium-cobalt magnets and guitar pickups.', ''],
  [63, 'Eu', 'Europium', 151.96, 'f', 'ln', '[Xe] 4f⁷ 6s²', [2, 8, 18, 25, 8, 2], 3, 'fb', 1.2, 198, 547.1, 1099, 1802, 's', [2, 3], 'Anti-counterfeit banknote ink and red/blue display phosphors.', ''],
  [64, 'Gd', 'Gadolinium', 157.25, 'f', 'ln', '[Xe] 4f⁷ 5d¹ 6s²', [2, 8, 18, 25, 9, 2], 3, 'fb', 1.2, 196, 593.4, 1585, 3546, 's', [3], 'MRI intravenous contrast agents and neutron shielding.', 'e'],
  [65, 'Tb', 'Terbium', 158.93, 'f', 'ln', '[Xe] 4f⁹ 6s²', [2, 8, 18, 27, 8, 2], 3, 'fb', 1.2, 194, 565.8, 1629, 3503, 's', [3, 4], 'Green phosphors and magnetostrictive acoustic actuators.', ''],
  [66, 'Dy', 'Dysprosium', 162.5, 'f', 'ln', '[Xe] 4f¹⁰ 6s²', [2, 8, 18, 28, 8, 2], 3, 'fb', 1.22, 192, 573.0, 1680, 2840, 's', [3], 'Keeps EV motor magnets from demagnetizing when hot.', ''],
  [67, 'Ho', 'Holmium', 164.93, 'f', 'ln', '[Xe] 4f¹¹ 6s²', [2, 8, 18, 29, 8, 2], 3, 'fb', 1.23, 192, 581.0, 1734, 2993, 's', [3], 'Surgical precision lasers and magnetic flux concentrators.', ''],
  [68, 'Er', 'Erbium', 167.26, 'f', 'ln', '[Xe] 4f¹² 6s²', [2, 8, 18, 30, 8, 2], 3, 'fb', 1.24, 189, 589.3, 1802, 3141, 's', [3], 'Undersea fiber-optic amplifiers powering global internet.', ''],
  [69, 'Tm', 'Thulium', 168.93, 'f', 'ln', '[Xe] 4f¹³ 6s²', [2, 8, 18, 31, 8, 2], 3, 'fb', 1.25, 190, 596.7, 1818, 2223, 's', [3], 'Portable medical X-ray units and solid-state lasers.', ''],
  [70, 'Yb', 'Ytterbium', 173.05, 'f', 'ln', '[Xe] 4f¹⁴ 6s²', [2, 8, 18, 32, 8, 2], 2, 'fb', 1.1, 187, 603.4, 1097, 1469, 's', [2, 3], 'Ultra-precise optical lattice clocks and fiber lasers.', ''],
  [71, 'Lu', 'Lutetium', 174.97, 'f', 'ln', '[Xe] 4f¹⁴ 5d¹ 6s²', [2, 8, 18, 32, 9, 2], 3, 'fb', 1.27, 187, 523.5, 1925, 3675, 's', [3], 'PET scan scintillator crystals and petroleum catalysts.', ''],

  // Period 6 (d- and p-block)
  [72, 'Hf', 'Hafnium', 178.49, 'd', 'tm', '[Xe] 4f¹⁴ 5d² 6s²', [2, 8, 18, 32, 10, 2], 4, 'ds', 1.3, 175, 658.5, 2506, 4876, 's', [4], 'Microprocessor gate insulators and reactor control rods.', ''],
  [73, 'Ta', 'Tantalum', 180.95, 'd', 'tm', '[Xe] 4f¹⁴ 5d³ 6s²', [2, 8, 18, 32, 11, 2], 5, 'ds', 1.5, 170, 761.0, 3290, 5731, 's', [5], 'Tiny smartphone capacitors and biocompatible bone implants.', ''],
  [74, 'W', 'Tungsten', 183.84, 'd', 'tm', '[Xe] 4f¹⁴ 5d⁴ 6s²', [2, 8, 18, 32, 12, 2], 6, 'ds', 2.36, 162, 770.0, 3695, 5828, 's', [4, 6], 'Tungsten carbide cutting tools, TIG electrodes, and filaments.', ''],
  [75, 'Re', 'Rhenium', 186.21, 'd', 'tm', '[Xe] 4f¹⁴ 5d⁵ 6s²', [2, 8, 18, 32, 13, 2], 7, 'ds', 1.9, 151, 760.0, 3459, 5869, 's', [4, 7], 'Jet-engine turbine blade superalloys and fuel catalysts.', ''],
  [76, 'Os', 'Osmium', 190.23, 'd', 'tm', '[Xe] 4f¹⁴ 5d⁶ 6s²', [2, 8, 18, 32, 14, 2], 8, 'ds', 2.2, 144, 840.0, 3306, 5285, 's', [4, 8], 'Densest natural element; fountain-pen nib tips and pivots.', ''],
  [77, 'Ir', 'Iridium', 192.22, 'd', 'tm', '[Xe] 4f¹⁴ 5d⁷ 6s²', [2, 8, 18, 32, 15, 2], 9, 'ds', 2.2, 141, 880.0, 2719, 4701, 's', [3, 4], 'High-end spark plugs, OLED emitters, and crucibles.', ''],
  [78, 'Pt', 'Platinum', 195.08, 'd', 'tm', '[Xe] 4f¹⁴ 5d⁹ 6s¹', [2, 8, 18, 32, 17, 1], 10, 'ds', 2.28, 136, 870.0, 2041.4, 4098, 's', [2, 4], 'Fuel-cell catalysts, catalytic converters, and cancer drugs.', 'e'],
  [79, 'Au', 'Gold', 196.97, 'd', 'tm', '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', [2, 8, 18, 32, 18, 1], 11, 'ds', 2.54, 136, 890.1, 1337.33, 3129, 's', [1, 3], 'Corrosion-free electronics contacts, jewelry, and space visors.', 'e'],
  [80, 'Hg', 'Mercury', 200.59, 'd', 'tm', '[Xe] 4f¹⁴ 5d¹⁰ 6s²', [2, 8, 18, 32, 18, 2], 2, 'fd', 2.0, 132, 1007.1, 234.32, 629.88, 'l', [1, 2], 'Historical thermometers/barometers and compact fluorescent lamps.', ''],
  [81, 'Tl', 'Thallium', 204.38, 'p', 'pt', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹', [2, 8, 18, 32, 18, 3], 3, 'mg', 1.62, 145, 589.4, 577, 1746, 's', [1, 3], 'Infrared optical lenses and specialized cardiac imaging.', ''],
  [82, 'Pb', 'Lead', 207.2, 'p', 'pt', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', [2, 8, 18, 32, 18, 4], 4, 'mg', 2.33, 146, 715.6, 600.61, 2022, 's', [2, 4], 'Car starter batteries and X-ray/radiation shielding.', ''],
  [83, 'Bi', 'Bismuth', 208.98, 'p', 'pt', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³', [2, 8, 18, 32, 18, 5], 5, 'mg', 2.02, 148, 703.0, 544.7, 1837, 's', [3, 5], 'Stomach soothing medicine, fire sprinklers, and safe solders.', 'r'],
  [84, 'Po', 'Polonium', 209, 'p', 'pt', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴', [2, 8, 18, 32, 18, 6], 6, 'mg', 2.0, 140, 812.1, 527, 1235, 's', [2, 4], 'Industrial static eliminators and spacecraft heat sources.', 'ri'],
  [85, 'At', 'Astatine', 210, 'p', 'ml', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵', [2, 8, 18, 32, 18, 7], 7, 'mg', 2.2, 150, 899.0, 575, 610, 's', [-1, 1], 'Targeted alpha-particle cancer therapy research.', 'ri'],
  [86, 'Rn', 'Radon', 222, 'p', 'ng', '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶', [2, 8, 18, 32, 18, 8], 8, 'mg', 2.2, 150, 1037.0, 202, 211.5, 'g', [0, 2], 'Natural radioactive soil gas monitored for indoor air safety.', 'ri'],

  // Period 7 (s-block)
  [87, 'Fr', 'Francium', 223, 's', 'am', '[Rn] 7s¹', [2, 8, 18, 32, 18, 8, 1], 1, 'mg', 0.7, 260, 393.0, 300, 950, 's', [1], 'Rare radioactive alkali metal studied in laser-trap physics.', 'ri'],
  [88, 'Ra', 'Radium', 226, 's', 'ae', '[Rn] 7s²', [2, 8, 18, 32, 18, 8, 2], 2, 'mg', 0.9, 221, 509.3, 973, 2010, 's', [2], 'Targeted radiotherapy (Ra-223) and historic watch dials.', 'ri'],

  // Actinides (89–103) — Cordero (2008) stops at Cm (96), so 97–103 radii stay null
  [89, 'Ac', 'Actinium', 227, 'f', 'ac', '[Rn] 6d¹ 7s²', [2, 8, 18, 32, 18, 9, 2], 3, 'fb', 1.1, 215, 499.0, 1323, 3471, 's', [3], 'Targeted alpha-therapy cancer research (Ac-225).', 'ri'],
  [90, 'Th', 'Thorium', 232.04, 'f', 'ac', '[Rn] 6d² 7s²', [2, 8, 18, 32, 18, 10, 2], 4, 'fb', 1.3, 206, 587.0, 2023, 5061, 's', [4], 'High-temp ceramics, TIG welding tips, and next-gen reactors.', 're'],
  [91, 'Pa', 'Protactinium', 231.04, 'f', 'ac', '[Rn] 5f² 6d¹ 7s²', [2, 8, 18, 32, 20, 9, 2], 5, 'fb', 1.5, 200, 568.0, 1841, 4300, 's', [4, 5], 'Ocean-sediment radiometric dating and basic actinide research.', 're'],
  [92, 'U', 'Uranium', 238.03, 'f', 'ac', '[Rn] 5f³ 6d¹ 7s²', [2, 8, 18, 32, 21, 9, 2], 6, 'fb', 1.38, 196, 597.6, 1405.3, 4404, 's', [4, 6], 'Nuclear power plant fuel and geological dating.', 're'],
  [93, 'Np', 'Neptunium', 237, 'f', 'ac', '[Rn] 5f⁴ 6d¹ 7s²', [2, 8, 18, 32, 22, 9, 2], 7, 'fb', 1.36, 190, 604.5, 917, 4273, 's', [3, 4, 5, 6], 'Neutron detection instruments and Pu-238 precursor.', 'rie'],
  [94, 'Pu', 'Plutonium', 244, 'f', 'ac', '[Rn] 5f⁶ 7s²', [2, 8, 18, 32, 24, 8, 2], 8, 'fb', 1.28, 187, 584.7, 912.5, 3505, 's', [3, 4, 5, 6], 'Deep-space probe RTG generators (Voyager, Perseverance).', 'ri'],
  [95, 'Am', 'Americium', 243, 'f', 'ac', '[Rn] 5f⁷ 7s²', [2, 8, 18, 32, 25, 8, 2], 3, 'fb', 1.3, 180, 578.0, 1449, 2880, 's', [3, 4], 'Ionization-type household smoke detectors (Am-241).', 'ri'],
  [96, 'Cm', 'Curium', 247, 'f', 'ac', '[Rn] 5f⁷ 6d¹ 7s²', [2, 8, 18, 32, 25, 9, 2], 3, 'fb', 1.3, 169, 581.0, 1613, 3383, 's', [3], 'Mars rover alpha-particle X-ray rock spectrometers.', 'rie'],
  [97, 'Bk', 'Berkelium', 247, 'f', 'ac', '[Rn] 5f⁹ 7s²', [2, 8, 18, 32, 27, 8, 2], 3, 'fb', 1.3, null, 601.0, 1259, 2900, 's', [3, 4], 'Synthetic target for creating superheavy elements like Ts.', 'ri'],
  [98, 'Cf', 'Californium', 251, 'f', 'ac', '[Rn] 5f¹⁰ 7s²', [2, 8, 18, 32, 28, 8, 2], 3, 'fb', 1.3, null, 608.0, 1173, 1743, 's', [3], 'Portable neutron source for reactor startup and scanning.', 'ri'],
  [99, 'Es', 'Einsteinium', 252, 'f', 'ac', '[Rn] 5f¹¹ 7s²', [2, 8, 18, 32, 29, 8, 2], 3, 'fb', 1.3, null, 619.0, 1133, 1269, 's', [3], 'Laboratory research into heavy-element bonding.', 'ri'],
  [100, 'Fm', 'Fermium', 257, 'f', 'ac', '[Rn] 5f¹² 7s²', [2, 8, 18, 32, 30, 8, 2], 3, 'fb', 1.3, null, 627.0, 1800, null, 's', [3], 'Synthetic research element produced in trace amounts.', 'ri'],
  [101, 'Md', 'Mendelevium', 258, 'f', 'ac', '[Rn] 5f¹³ 7s²', [2, 8, 18, 32, 31, 8, 2], 3, 'fb', 1.3, null, 635.0, 1100, null, 's', [2, 3], 'Synthetic research element named after Dmitri Mendeleev.', 'ri'],
  [102, 'No', 'Nobelium', 259, 'f', 'ac', '[Rn] 5f¹⁴ 7s²', [2, 8, 18, 32, 32, 8, 2], 2, 'fb', 1.3, null, 642.0, 1100, null, 's', [2, 3], 'Synthetic research element notable for stable +2 ion state.', 'ri'],
  [103, 'Lr', 'Lawrencium', 266, 'f', 'ac', '[Rn] 5f¹⁴ 7s² 7p¹', [2, 8, 18, 32, 32, 8, 3], 3, 'fb', 1.3, null, 470.0, 1900, null, 's', [3], 'Nuclear physics research on relativistic orbital shifts.', 'rie'],

  // Period 7 transactinides (104–118) — unmeasured bulk properties stay null
  [104, 'Rf', 'Rutherfordium', 267, 'd', 'tm', '[Rn] 5f¹⁴ 6d² 7s²', [2, 8, 18, 32, 32, 10, 2], 4, 'ds', null, null, null, null, null, 'u', [4], 'Purely nuclear synthesis research.', 'ri'],
  [105, 'Db', 'Dubnium', 268, 'd', 'tm', '[Rn] 5f¹⁴ 6d³ 7s²', [2, 8, 18, 32, 32, 11, 2], 5, 'ds', null, null, null, null, null, 'u', [5], 'Purely nuclear synthesis research.', 'ri'],
  [106, 'Sg', 'Seaborgium', 269, 'd', 'tm', '[Rn] 5f¹⁴ 6d⁴ 7s²', [2, 8, 18, 32, 32, 12, 2], 6, 'ds', null, null, null, null, null, 'u', [6], 'Purely nuclear synthesis research.', 'ri'],
  [107, 'Bh', 'Bohrium', 270, 'd', 'tm', '[Rn] 5f¹⁴ 6d⁵ 7s²', [2, 8, 18, 32, 32, 13, 2], 7, 'ds', null, null, null, null, null, 'u', [7], 'Purely nuclear synthesis research.', 'ri'],
  [108, 'Hs', 'Hassium', 277, 'd', 'tm', '[Rn] 5f¹⁴ 6d⁶ 7s²', [2, 8, 18, 32, 32, 14, 2], 8, 'ds', null, null, null, null, null, 'u', [8], 'Purely nuclear synthesis research.', 'ri'],
  [109, 'Mt', 'Meitnerium', 278, 'd', 'tm', '[Rn] 5f¹⁴ 6d⁷ 7s²', [2, 8, 18, 32, 32, 15, 2], 9, 'ds', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [110, 'Ds', 'Darmstadtium', 281, 'd', 'tm', '[Rn] 5f¹⁴ 6d⁸ 7s²', [2, 8, 18, 32, 32, 16, 2], 10, 'ds', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [111, 'Rg', 'Roentgenium', 282, 'd', 'tm', '[Rn] 5f¹⁴ 6d⁹ 7s²', [2, 8, 18, 32, 32, 17, 2], 11, 'ds', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [112, 'Cn', 'Copernicium', 285, 'd', 'tm', '[Rn] 5f¹⁴ 6d¹⁰ 7s²', [2, 8, 18, 32, 32, 18, 2], 2, 'fd', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [113, 'Nh', 'Nihonium', 286, 'p', 'pt', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹', [2, 8, 18, 32, 32, 18, 3], 3, 'mg', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [114, 'Fl', 'Flerovium', 289, 'p', 'pt', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²', [2, 8, 18, 32, 32, 18, 4], 4, 'mg', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [115, 'Mc', 'Moscovium', 290, 'p', 'pt', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³', [2, 8, 18, 32, 32, 18, 5], 5, 'mg', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [116, 'Lv', 'Livermorium', 293, 'p', 'pt', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴', [2, 8, 18, 32, 32, 18, 6], 6, 'mg', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [117, 'Ts', 'Tennessine', 294, 'p', 'ml', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵', [2, 8, 18, 32, 32, 18, 7], 7, 'mg', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research.', 'rip'],
  [118, 'Og', 'Oganesson', 294, 'p', 'ng', '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶', [2, 8, 18, 32, 32, 18, 8], 8, 'mg', null, null, null, null, null, 'u', [], 'Purely nuclear synthesis research (half-life under 1 millisecond).', 'rip'],
];

function getCoords(z) {
  if (z === 1) return { period: 1, group: 1, gridRow: 1, gridColumn: 1 };
  if (z === 2) return { period: 1, group: 18, gridRow: 1, gridColumn: 18 };
  if (z <= 4) return { period: 2, group: z - 2, gridRow: 2, gridColumn: z - 2 };
  if (z <= 10) return { period: 2, group: z + 8, gridRow: 2, gridColumn: z + 8 };
  if (z <= 12) return { period: 3, group: z - 10, gridRow: 3, gridColumn: z - 10 };
  if (z <= 18) return { period: 3, group: z, gridRow: 3, gridColumn: z };
  if (z <= 36) return { period: 4, group: z - 18, gridRow: 4, gridColumn: z - 18 };
  if (z <= 54) return { period: 5, group: z - 36, gridRow: 5, gridColumn: z - 36 };
  if (z <= 56) return { period: 6, group: z - 54, gridRow: 6, gridColumn: z - 54 };
  if (z <= 71) return { period: 6, group: 3, gridRow: 9, gridColumn: 3 + (z - 57) };
  if (z <= 86) return { period: 6, group: 4 + (z - 72), gridRow: 6, gridColumn: 4 + (z - 72) };
  if (z <= 88) return { period: 7, group: z - 86, gridRow: 7, gridColumn: z - 86 };
  if (z <= 103) return { period: 7, group: 3, gridRow: 10, gridColumn: 3 + (z - 89) };
  return { period: 7, group: 4 + (z - 104), gridRow: 7, gridColumn: 4 + (z - 104) };
}

const elements = ROWS.map((row) => {
  const [
    atomicNumber, symbol, name, atomicMass, block, catCode, electronConfig,
    shells, valenceElectrons, vbCode, electronegativityPauling, atomicRadiusPm,
    firstIonizationKjMol, meltingPointK, boilingPointK, phaseCode, oxidationStates,
    everydayUse, flags = '',
  ] = row;

  const { period, group, gridRow, gridColumn } = getCoords(atomicNumber);

  const entry = {
    atomicNumber,
    symbol,
    name,
    atomicMass,
    ...(flags.includes('i') ? { massIsMostStableIsotope: true } : {}),
    period,
    group,
    gridRow,
    gridColumn,
    block,
    category: CAT[catCode],
    ...(flags.includes('p') ? { isCategoryPredicted: true } : {}),
    ...(flags.includes('r') ? { isRadioactive: true } : {}),
    electronConfig,
    shells,
    outerShellElectrons: shells[shells.length - 1],
    valenceElectrons,
    valenceBasis: VB[vbCode],
    ...(flags.includes('e') ? { isConfigException: true } : {}),
    electronegativityPauling,
    atomicRadiusPm,
    firstIonizationKjMol,
    meltingPointK,
    boilingPointK,
    stpPhase: PHASE[phaseCode],
    oxidationStates,
    everydayUse,
    ...(NOTES[atomicNumber] ? { placementNote: NOTES[atomicNumber] } : {}),
  };
  return entry;
});

if (elements.length !== 118) {
  throw new Error(`Expected 118 elements, got ${elements.length}`);
}

const dataset = {
  metadata: {
    schemaVersion: '1.0.0',
    radiusType: 'covalent-single-bond',
    temperatureStandardK: 298.15,
    group3Convention: 'La-Ac',
    dataSources: [
      'IUPAC Periodic Table',
      'NIST Atomic Spectra Database',
      'PubChem',
      'Cordero et al. (2008) Covalent Radii (Z=1–96)',
    ],
    lastVerified: '2026-12',
  },
  elements,
};

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(dataset, null, 2) + '\n', 'utf8');
console.log(`Generated ${elements.length} elements -> ${OUT_FILE}`);