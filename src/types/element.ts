export type SubshellBlock = 's' | 'p' | 'd' | 'f';

export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth-metal'
  | 'transition-metal'
  | 'post-transition-metal'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type StpPhase = 'solid' | 'liquid' | 'gas' | 'unknown';

export type ValenceBasis =
  | 'main-group'         // Groups 1–2, 13–18 (outermost s + p electrons)
  | 'd-plus-s'           // Transition metals where partially filled d counts
  | 'outer-s-filled-d'   // e.g. Zn, Cd, Hg (filled d10 acts as core)
  | 'f-block-convention'; // Lanthanides / Actinides

export type TrendMetric =
  | 'category'
  | 'valence'
  | 'electronegativity'
  | 'atomicRadius'
  | 'ionizationEnergy';

export type PaletteMode = 'standard' | 'colorblind';

export interface ElementData {
  atomicNumber: number;           // Z (1–118)
  symbol: string;
  name: string;
  atomicMass: number;
  massIsMostStableIsotope?: boolean; // true for radioactive elements shown as [227], [294]

  // Periodic table coordinates (18-column grid; row 8 reserved for f-block gap)
  period: number;                 // 1–7
  group: number;                  // 1–18 (use 3 for f-block under La–Ac convention)
  gridRow: number;                // 1–7, 9 (lanthanides), 10 (actinides)
  gridColumn: number;             // 1–18 (f-block occupies cols 3–17)

  block: SubshellBlock;
  category: ElementCategory;
  isCategoryPredicted?: boolean;  // e.g., superheavy elements 109–118
  isRadioactive?: boolean;

  // Electronic structure
  electronConfig: string;         // e.g., "[Ar] 3d¹⁰ 4s¹"
  shells: number[];               // Electrons per principal shell (must sum to Z)
  outerShellElectrons: number;    // Last value in shells[]
  valenceElectrons: number;       // Count used in the Valence trend (basis-aware)
  valenceBasis: ValenceBasis;
  isConfigException?: boolean;    // Flags Aufbau exceptions like Cr, Cu, Pd, Au

  // Measurable properties (null = unmeasured / undefined, never fabricated)
  electronegativityPauling: number | null;
  atomicRadiusPm: number | null;
  firstIonizationKjMol: number | null;
  meltingPointK: number | null;
  boilingPointK: number | null;
  stpPhase: StpPhase;             // Phase at 298.15 K, 1 atm

  // Student learning extras
  oxidationStates: number[];      // Common states; empty array if unconfirmed
  everydayUse: string;
  placementNote?: string;         // Optional note for edge cases (H, He, La/Ac, exceptions)
}

export interface DatasetMetadata {
  schemaVersion: string;
  radiusType: 'covalent-single-bond' | 'calculated' | 'empirical';
  temperatureStandardK: number;
  group3Convention: 'La-Ac' | 'Lu-Lr';
  dataSources: string[];
  lastVerified: string;
}

export interface PeriodicDataset {
  metadata: DatasetMetadata;
  elements: ElementData[];
}