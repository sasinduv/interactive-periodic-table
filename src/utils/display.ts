import type { ElementCategory, ElementData, StpPhase, TrendMetric } from '../types/element';

export const STANDARD_GRADIENT =
  'linear-gradient(90deg, rgb(244, 248, 255), rgb(125, 211, 252), rgb(52, 211, 153), rgb(167, 139, 250))';

export const COLORBLIND_GRADIENT =
  'linear-gradient(90deg, rgb(238, 242, 185), rgb(144, 215, 136), rgb(85, 180, 184), rgb(120, 132, 204))';

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  'alkali-metal': 'Alkali Metal',
  'alkaline-earth-metal': 'Alkaline Earth Metal',
  'transition-metal': 'Transition Metal',
  'post-transition-metal': 'Post-Transition Metal',
  metalloid: 'Metalloid',
  'reactive-nonmetal': 'Reactive Nonmetal',
  'noble-gas': 'Noble Gas',
  lanthanide: 'Lanthanide',
  actinide: 'Actinide',
};

export const PHASE_LABELS: Record<StpPhase, string> = {
  solid: 'Solid',
  liquid: 'Liquid',
  gas: 'Gas',
  unknown: 'Unknown',
};

export interface TrendMeta {
  label: string;
  heading: string;
  subtitle: string;
  minLabel: string;
  maxLabel: string;
}

export const TREND_META: Record<TrendMetric, TrendMeta> = {
  category: {
    label: 'Chemical Category',
    heading: 'Chemical Categories',
    subtitle: 'Grouped by shared physical & bonding behavior',
    minLabel: '',
    maxLabel: '',
  },
  valence: {
    label: 'Valence Electrons',
    heading: 'Valence Electrons Trend (1 to 12)',
    subtitle: 'Main groups: 1–8 outer s+p · Transition metals may include d electrons',
    minLabel: '1 e⁻',
    maxLabel: '12 e⁻',
  },
  electronegativity: {
    label: 'Electronegativity (Pauling)',
    heading: 'Electronegativity Trend (Pauling)',
    subtitle: 'Increases across a period, decreases down a group →',
    minLabel: '0.7',
    maxLabel: '3.98 (F)',
  },
  atomicRadius: {
    label: 'Atomic Radius (pm)',
    heading: 'Atomic Radius Trend (pm)',
    subtitle: 'Decreases across a period, increases down a group',
    minLabel: '31 pm',
    maxLabel: '260 pm',
  },
  ionizationEnergy: {
    label: '1st Ionization Energy',
    heading: '1st Ionization Energy (kJ/mol)',
    subtitle: 'Energy needed to remove the outermost electron',
    minLabel: '375 kJ/mol',
    maxLabel: '2372 kJ/mol',
  },
};

export function getTrendValue(el: ElementData, trend: TrendMetric): number | null {
  switch (trend) {
    case 'category':
      return 1; // Category is always defined
    case 'valence':
      return el.valenceElectrons;
    case 'electronegativity':
      return el.electronegativityPauling;
    case 'atomicRadius':
      return el.atomicRadiusPm;
    case 'ionizationEnergy':
      return el.firstIonizationKjMol;
  }
}

export function formatTrendTileLabel(el: ElementData, trend: TrendMetric): string {
  switch (trend) {
    case 'category':
      return el.block + '-blk';
    case 'valence':
      return `v:${el.valenceElectrons}`;
    case 'electronegativity':
      return el.electronegativityPauling === null ? 'N/A' : el.electronegativityPauling.toFixed(2);
    case 'atomicRadius':
      return el.atomicRadiusPm === null ? 'N/A' : `${el.atomicRadiusPm}`;
    case 'ionizationEnergy':
      return el.firstIonizationKjMol === null ? 'N/A' : `${Math.round(el.firstIonizationKjMol)}`;
  }
}

export function formatOxidationStates(states: number[]): string {
  if (states.length === 0) return 'Unconfirmed';
  return states.map((s) => (s > 0 ? `+${s}` : `${s}`)).join(', ');
}