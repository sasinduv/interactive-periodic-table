import type { FC } from 'react';
import type { ElementData, StpPhase } from '../types/element';
import { formatElectronCount, formatMass, getPlacementExplainer } from '../utils/chemistry';
import { CATEGORY_LABELS, formatOxidationStates, PHASE_LABELS } from '../utils/display';
import { BohrModel } from './BohrModel';
import { Link } from 'react-router';


interface InspectorCardProps {
  element: ElementData;
  currentPhase: StpPhase;
  temperatureK: number;
  isRoomTemp: boolean;
}

const VALENCE_BASIS_NOTES: Record<ElementData['valenceBasis'], string> = {
  'main-group': 'outer s + p',
  'd-plus-s': 'd + s electrons',
  'outer-s-filled-d': 'outer s (filled d core)',
  'f-block-convention': 'group convention',
};


export const InspectorCard: FC<InspectorCardProps> = ({
  element,
  currentPhase,
  temperatureK,
  isRoomTemp,
}) => {
  return (
    <section className="ptable-inspector" aria-live="polite" aria-label={`Details for ${element.name}`}>
      <div className="inspector-left">
        <div className="inspector-title-row">
          <span className="inspector-symbol">{element.symbol}</span>
          <div className="inspector-meta-stack">
            <span className="inspector-z">#{element.atomicNumber}</span>
            <span className="inspector-mass">{formatMass(element)}</span>
          </div>
        </div>
        <h2 className="inspector-name">{element.name}</h2>
        <div className="inspector-badges">
          <span className={`category-pill cat-${element.category}`}>
            {CATEGORY_LABELS[element.category]}
          </span>
          {element.isCategoryPredicted && (
            <span className="flag-pill">Predicted</span>
          )}
          {element.isConfigException && (
            <span className="flag-pill">Aufbau Exception</span>
          )}
          {element.isRadioactive && (
            <span className="flag-pill flag-warn">Radioactive</span>
          )}
        </div>
        <p className="inspector-valence">
          Valence Count: <strong>{formatElectronCount(element.valenceElectrons)}</strong>{' '}
          <span className="muted-inline">({VALENCE_BASIS_NOTES[element.valenceBasis]})</span>
        </p>
        <Link
          to={`/element/${element.atomicNumber}`}
          className="btn-nav"
          style={{ marginTop: '0.5rem', fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}
        >
          Full Profile &amp; Research Data →
        </Link>
      </div>

      <div className="inspector-center">
        <BohrModel
          atomicNumber={element.atomicNumber}
          symbol={element.symbol}
          shells={element.shells}
          size={124}
        />
        <span className="inspector-shells">
          Shells: {element.shells.join(', ')}
        </span>
      </div>

      <div className="inspector-right">
        <div className="inspector-config-block">
          <span className="inspector-label">Electron Configuration</span>
          <code className="inspector-config">{element.electronConfig}</code>
        </div>
        <dl className="inspector-specs">
          <div>
            <dt>Outer Shell e⁻</dt>
            <dd>{element.outerShellElectrons}</dd>
          </div>
          <div>
            <dt>Orbital Subshell</dt>
            <dd>{element.block}-block</dd>
          </div>
          <div>
            <dt>Period / Group</dt>
            <dd>
              P{element.period} · G{element.group}
            </dd>
          </div>
          <div>
            <dt>{isRoomTemp ? 'State at STP' : `State at ${temperatureK} K`}</dt>
            <dd>{PHASE_LABELS[currentPhase]}</dd>
          </div>
          <div>
            <dt>Oxidation States</dt>
            <dd>{formatOxidationStates(element.oxidationStates)}</dd>
          </div>
        </dl>
        <p className="inspector-explainer">{getPlacementExplainer(element)}</p>
        <p className="inspector-use">
          <strong>Everyday use:</strong> {element.everydayUse}
        </p>
        {element.placementNote && (
          <p className="inspector-note">{element.placementNote}</p>
        )}
      </div>
    </section>
  );
};