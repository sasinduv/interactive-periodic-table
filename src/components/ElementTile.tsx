import type { FC } from 'react';
import type { ElementData, PaletteMode, StpPhase, TrendMetric } from '../types/element';
import { getTileBackground } from '../utils/chemistry';
import { formatTrendTileLabel, getTrendValue, PHASE_LABELS } from '../utils/display';

interface ElementTileProps {
  element: ElementData;
  trend: TrendMetric;
  palette: PaletteMode;
  phase: StpPhase;
  showPhaseBadge: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (atomicNumber: number) => void;
}

const PHASE_SHORT: Record<StpPhase, string> = {
  solid: 'S',
  liquid: 'L',
  gas: 'G',
  unknown: '?',
};

export const ElementTile: FC<ElementTileProps> = ({
  element,
  trend,
  palette,
  phase,
  showPhaseBadge,
  isSelected,
  isDimmed,
  onSelect,
}) => {
  const isMissing = trend !== 'category' && getTrendValue(element, trend) === null;
  const backgroundColor = getTileBackground(element, trend, palette);

  return (
    <button
      type="button"
      className="element-tile"
      data-selected={isSelected}
      data-dimmed={isDimmed}
      data-missing={isMissing}
      style={{
        gridRow: element.gridRow,
        gridColumn: element.gridColumn,
        backgroundColor,
      }}
      onClick={() => onSelect(element.atomicNumber)}
      aria-label={`${element.name}, atomic number ${element.atomicNumber}, ${PHASE_LABELS[phase]}`}
      aria-pressed={isSelected}
    >
      <span className="tile-top">
        <span className="tile-z">{element.atomicNumber}</span>
        {showPhaseBadge && (
          <span className={`phase-badge phase-${phase}`} title={PHASE_LABELS[phase]}>
            {PHASE_SHORT[phase]}
          </span>
        )}
      </span>
      <span className="tile-symbol">{element.symbol}</span>
      <span className="tile-value">{formatTrendTileLabel(element, trend)}</span>
    </button>
  );
};