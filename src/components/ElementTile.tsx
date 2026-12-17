import type { FC } from 'react';
import { Link } from 'react-router';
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
  onPreview: (atomicNumber: number) => void;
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
  onPreview,
}) => {
  const isMissing = trend !== 'category' && getTrendValue(element, trend) === null;
  const backgroundColor = getTileBackground(element, trend, palette);

  return (
    <Link
      to={`/element/${element.atomicNumber}`}
      className="element-tile"
      data-selected={isSelected}
      data-dimmed={isDimmed}
      data-missing={isMissing}
      style={{
        gridRow: element.gridRow,
        gridColumn: element.gridColumn,
        backgroundColor,
        textDecoration: 'none',
      }}
      onMouseEnter={() => onPreview(element.atomicNumber)}
      onFocus={() => onPreview(element.atomicNumber)}
      aria-label={`Open full profile for ${element.name}, atomic number ${element.atomicNumber}, ${PHASE_LABELS[phase]}`}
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
    </Link>
  );
};