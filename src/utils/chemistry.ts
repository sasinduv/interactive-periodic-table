import type { ElementCategory, ElementData, PaletteMode, StpPhase, TrendMetric } from '../types/element';

export const formatElectronCount = (count: number): string =>
  `${count} ${count === 1 ? 'electron' : 'electrons'}`;

export const formatMetric = (value: number | null, unit = ''): string =>
  value === null ? 'N/A' : `${value}${unit ? ` ${unit}` : ''}`;

export const formatMass = (el: ElementData): string =>
  el.massIsMostStableIsotope ? `[${el.atomicMass}] u` : `${el.atomicMass} u`;

export const getPhaseAtTemperature = (el: ElementData, tempK: number): StpPhase => {
  if (el.meltingPointK === null || el.boilingPointK === null) return 'unknown';
  if (tempK < el.meltingPointK) return 'solid';
  if (tempK < el.boilingPointK) return 'liquid';
  return 'gas';
};

export const getPlacementExplainer = (el: ElementData): string => {
  const shellLabel = el.shells.length === 1 ? '1 shell' : `${el.shells.length} shells`;
  if (el.valenceBasis === 'main-group') {
    return `Period ${el.period} → ${shellLabel} · Group ${el.group} → ${formatElectronCount(el.outerShellElectrons)} in outer shell.`;
  }
  return `Period ${el.period} → ${shellLabel} · Group ${el.group} (${el.block}-block) · ${el.outerShellElectrons} outermost s-e⁻, ${el.valenceElectrons} counted in ${el.valenceBasis}.`;
};

// Monotonic linear RGB interpolator (no hue wrap-around!)
function lerpRgb(t: number, stops: [number, number, number][]): string {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(Math.floor(scaled), stops.length - 2);
  const localT = scaled - idx;
  const [r1, g1, b1] = stops[idx];
  const [r2, g2, b2] = stops[idx + 1];
  const r = Math.round(r1 + (r2 - r1) * localT);
  const g = Math.round(g1 + (g2 - g1) * localT);
  const b = Math.round(b1 + (b2 - b1) * localT);
  return `rgb(${r}, ${g}, ${b})`;
}

const STANDARD_STOPS: [number, number, number][] = [
  [244, 248, 255], // soft ice blue
  [125, 211, 252], // sky
  [52, 211, 153],  // emerald
  [167, 139, 250], // violet (never wraps back to red!)
];

const COLORBLIND_STOPS: [number, number, number][] = [
  [238, 242, 185], // light Viridis yellow-tint (keeps black text readable)
  [144, 215, 136], // sage
  [85, 180, 184],  // teal
  [120, 132, 204], // muted indigo
];

const CATEGORY_COLORS: Record<ElementCategory, string> = {
  'alkali-metal': '#fecaca',
  'alkaline-earth-metal': '#fed7aa',
  'transition-metal': '#dbeafe',
  'post-transition-metal': '#ccfbf1',
  metalloid: '#dcfce7',
  'reactive-nonmetal': '#fef08a',
  'noble-gas': '#e9d5ff',
  lanthanide: '#fce7f3',
  actinide: '#fae8ff',
};

const TREND_RANGES: Record<Exclude<TrendMetric, 'category'>, [number, number]> = {
  valence: [1, 12],          // Covers main-group (1–8) + d-block (up to 12) without wrapping
  electronegativity: [0.7, 3.98],
  atomicRadius: [31, 260],
  ionizationEnergy: [375, 2372],
};

export function getTileBackground(
  el: ElementData,
  trend: TrendMetric,
  palette: PaletteMode
): string {
  if (trend === 'category') return CATEGORY_COLORS[el.category];

  const rawMap: Record<Exclude<TrendMetric, 'category'>, number | null> = {
    valence: el.valenceElectrons,
    electronegativity: el.electronegativityPauling,
    atomicRadius: el.atomicRadiusPm,
    ionizationEnergy: el.firstIonizationKjMol,
  };

  const value = rawMap[trend];
  if (value === null) return '#f1f5f9'; // Neutral grey for unmeasured / N/A

  const [min, max] = TREND_RANGES[trend];
  const t = (value - min) / (max - min);
  return lerpRgb(t, palette === 'colorblind' ? COLORBLIND_STOPS : STANDARD_STOPS);
}