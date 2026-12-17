import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import rawDataset from './data/elements.json';
import type {
  ElementData,
  PaletteMode,
  PeriodicDataset,
  SubshellBlock,
  TrendMetric,
} from './types/element';
import { ElementTile } from './components/ElementTile';
import { InspectorCard } from './components/InspectorCard';
import { ElementDetailPage } from './pages/ElementDetailPage';
import { formatMetric, getPhaseAtTemperature } from './utils/chemistry';
import {
  COLORBLIND_GRADIENT,
  STANDARD_GRADIENT,
  TREND_META,
} from './utils/display';
import './styles/periodic-table.css';
import './App.css';

const dataset = rawDataset as unknown as PeriodicDataset;
const ROOM_TEMP_K = Math.round(dataset.metadata.temperatureStandardK);

function moveSelectionByArrow(
  current: ElementData,
  key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown',
  pool: ElementData[],
): ElementData | null {
  if (pool.length === 0) return null;

  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const idx = pool.findIndex((e) => e.atomicNumber === current.atomicNumber);
    if (idx === -1) return pool[0];
    const nextIdx = key === 'ArrowRight' ? idx + 1 : idx - 1;
    return nextIdx >= 0 && nextIdx < pool.length ? pool[nextIdx] : null;
  }

  const candidates = pool.filter((e) =>
    key === 'ArrowDown' ? e.gridRow > current.gridRow : e.gridRow < current.gridRow,
  );
  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    const rowDiff =
      Math.abs(a.gridRow - current.gridRow) - Math.abs(b.gridRow - current.gridRow);
    const colDiff =
      Math.abs(a.gridColumn - current.gridColumn) - Math.abs(b.gridColumn - current.gridColumn);
    return rowDiff || colDiff;
  });
  return candidates[0];
}

function PeriodicTablePage() {
  const sortedElements = useMemo(
    () => [...dataset.elements].sort((a, b) => a.atomicNumber - b.atomicNumber),
    [],
  );

  const [selectedZ, setSelectedZ] = useState<number>(
    sortedElements[0]?.atomicNumber ?? 1,
  );
  const [trend, setTrend] = useState<TrendMetric>('valence');
  const [blockFilter, setBlockFilter] = useState<'all' | SubshellBlock>('all');
  const [palette, setPalette] = useState<PaletteMode>('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [temperatureK, setTemperatureK] = useState(ROOM_TEMP_K);

  const selectedIndex = Math.max(
    0,
    sortedElements.findIndex((e) => e.atomicNumber === selectedZ),
  );
  const selectedElement = sortedElements[selectedIndex];

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const isRoomTemp = temperatureK === ROOM_TEMP_K;
  const activeTrend = TREND_META[trend];

  // Keyboard arrow navigation across the table
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      if (!selectedElement) return;

      e.preventDefault();
      const next = moveSelectionByArrow(
        selectedElement,
        e.key as 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown',
        sortedElements,
      );
      if (next) setSelectedZ(next.atomicNumber);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElement, sortedElements]);

  const handleSearchEnter = () => {
    if (!trimmedQuery) return;
    const match = sortedElements.find(
      (el) =>
        el.symbol.toLowerCase() === trimmedQuery ||
        el.name.toLowerCase().includes(trimmedQuery) ||
        String(el.atomicNumber) === trimmedQuery,
    );
    if (match) setSelectedZ(match.atomicNumber);
  };

  if (!selectedElement) {
    return <main className="app-shell">No elements found in src/data/elements.json.</main>;
  }

  return (
    <main className="app-shell">
      <div className="ptable-card">
        <header className="trend-header">
          <div>
            <h1 className="trend-title">{activeTrend.heading}</h1>
            <p className="trend-subtitle">{activeTrend.subtitle}</p>
          </div>
          {trend !== 'category' && (
            <div className="trend-legend" aria-hidden="true">
              <span>{activeTrend.minLabel}</span>
              <span
                className="legend-bar"
                style={{
                  background:
                    palette === 'colorblind' ? COLORBLIND_GRADIENT : STANDARD_GRADIENT,
                }}
              />
              <span>{activeTrend.maxLabel}</span>
            </div>
          )}
        </header>

        <div className="ptable-scroll">
          <div className="ptable-grid" role="grid" aria-label="Periodic Table of Elements">
            <InspectorCard
              element={selectedElement}
              currentPhase={getPhaseAtTemperature(selectedElement, temperatureK)}
              temperatureK={temperatureK}
              isRoomTemp={isRoomTemp}
            />

            {/* Group 3 f-block placeholders */}
            <div
              className="fblock-placeholder"
              style={{ gridRow: 6, gridColumn: 3 }}
            >
              <strong>57–71</strong>
              <span>La–Lu</span>
            </div>
            <div
              className="fblock-placeholder"
              style={{ gridRow: 7, gridColumn: 3 }}
            >
              <strong>89–103</strong>
              <span>Ac–Lr</span>
            </div>

            {sortedElements.map((el) => {
              const matchesBlock = blockFilter === 'all' || el.block === blockFilter;
              const matchesSearch =
                !trimmedQuery ||
                el.name.toLowerCase().includes(trimmedQuery) ||
                el.symbol.toLowerCase().includes(trimmedQuery) ||
                String(el.atomicNumber) === trimmedQuery;

              return (
                <ElementTile
                  key={el.atomicNumber}
                  element={el}
                  trend={trend}
                  palette={palette}
                  phase={getPhaseAtTemperature(el, temperatureK)}
                  showPhaseBadge={!isRoomTemp}
                  isSelected={el.atomicNumber === selectedElement.atomicNumber}
                  isDimmed={!matchesBlock || !matchesSearch}
                  onPreview={setSelectedZ}
                />
              );
            })}
          </div>
        </div>

        {/* 3-metric KPI bar */}
        <section className="kpi-strip" aria-label="Selected element measurements">
          <div className="kpi-item">
            <span className="kpi-label">Electroneg.</span>
            <strong className="kpi-value">
              {selectedElement.electronegativityPauling === null
                ? 'N/A'
                : selectedElement.electronegativityPauling.toFixed(2)}
            </strong>
          </div>
          <div className="kpi-item">
            <span className="kpi-label">Atomic Radius</span>
            <strong className="kpi-value">
              {formatMetric(selectedElement.atomicRadiusPm, 'pm')}
            </strong>
          </div>
          <div className="kpi-item">
            <span className="kpi-label">1st Ionization</span>
            <strong className="kpi-value">
              {formatMetric(selectedElement.firstIonizationKjMol, 'kJ/mol')}
            </strong>
          </div>
        </section>

        {/* Controls */}
        <section className="controls-grid" aria-label="Periodic table controls">
          <label className="control-group">
            <span>Property Trend</span>
            <select
              value={trend}
              onChange={(e) => setTrend(e.target.value as TrendMetric)}
            >
              {(Object.keys(TREND_META) as TrendMetric[]).map((key) => (
                <option key={key} value={key}>
                  {TREND_META[key].label}
                </option>
              ))}
            </select>
          </label>

          <label className="control-group">
            <span>Subshell Block</span>
            <select
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value as 'all' | SubshellBlock)}
            >
              <option value="all">All</option>
              <option value="s">s-Block</option>
              <option value="p">p-Block</option>
              <option value="d">d-Block</option>
              <option value="f">f-Block</option>
            </select>
          </label>

          <label className="control-group">
            <span>
              Atomic Number (Z) —{' '}
              <strong>
                #{selectedElement.atomicNumber} {selectedElement.symbol}
              </strong>
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(0, sortedElements.length - 1)}
              step={1}
              value={selectedIndex}
              onChange={(e) => {
                const next = sortedElements[Number(e.target.value)];
                if (next) setSelectedZ(next.atomicNumber);
              }}
            />
          </label>

          <label className="control-group">
            <span>Find Element</span>
            <input
              type="search"
              placeholder="Name, symbol, or Z (Enter)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearchEnter();
              }}
            />
          </label>

          <label className="control-group">
            <span>
              Temperature — <strong>{temperatureK} K</strong>
              <button
                type="button"
                className="link-reset"
                onClick={() => setTemperatureK(ROOM_TEMP_K)}
              >
                Room ({ROOM_TEMP_K} K)
              </button>
            </span>
            <input
              type="range"
              min={0}
              max={6000}
              step={10}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
            />
          </label>

          <label className="control-toggle">
            <input
              type="checkbox"
              checked={palette === 'colorblind'}
              onChange={(e) =>
                setPalette(e.target.checked ? 'colorblind' : 'standard')
              }
            />
            <span>Colorblind-safe palette</span>
          </label>
        </section>

        <footer className="app-footer">
          <span>
            Loaded {sortedElements.length} / 118 elements · Radius type:{' '}
            {dataset.metadata.radiusType} · Group 3 convention:{' '}
            {dataset.metadata.group3Convention}
          </span>
          <span>Click any tile for full research profile · Use ← ↑ ↓ → to preview</span>
        </footer>
      </div>
    </main>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<PeriodicTablePage />} />
      <Route path="/element/:atomicNumber" element={<ElementDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;