import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import rawDataset from '../data/elements.json';
import type { PeriodicDataset } from '../types/element';
import type {
  BowserinatorElement,
  PubChemSectionSummary,
  WikiSummary,
} from '../types/research';
import {
  buildImageCandidates,
  fetchBowserinatorElement,
  fetchPubChemSections,
  fetchWikipediaSummary,
} from '../services/elementApi';
import { formatMass, formatMetric, getPlacementExplainer } from '../utils/chemistry';
import { CATEGORY_LABELS, formatOxidationStates, PHASE_LABELS } from '../utils/display';
import { BohrModel } from '../components/BohrModel';
import { IonizationChart } from '../components/IonizationChart';

const dataset = rawDataset as unknown as PeriodicDataset;

const formatKelvinAndC = (k: number | null): string =>
  k === null ? 'N/A' : `${k} K (${(k - 273.15).toFixed(1)} °C)`;

export function ElementDetailPage() {
  const { atomicNumber } = useParams<{ atomicNumber: string }>();
  const navigate = useNavigate();

  const sorted = useMemo(
    () => [...dataset.elements].sort((a, b) => a.atomicNumber - b.atomicNumber),
    [],
  );

  const z = Number(atomicNumber);
  const idx = sorted.findIndex((e) => e.atomicNumber === z);
  const element = idx >= 0 ? sorted[idx] : undefined;
  const prevEl = idx > 0 ? sorted[idx - 1] : null;
  const nextEl = idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null;

  const [bowser, setBowser] = useState<BowserinatorElement | null>(null);
  const [wiki, setWiki] = useState<WikiSummary | null>(null);
  const [pubChem, setPubChem] = useState<PubChemSectionSummary[]>([]);
  const [loadingRemote, setLoadingRemote] = useState(true);
  const [imgIndex, setImgIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [z]);

  // Arrow-key navigation between adjacent elements
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && prevEl) navigate(`/element/${prevEl.atomicNumber}`);
      if (e.key === 'ArrowRight' && nextEl) navigate(`/element/${nextEl.atomicNumber}`);
      if (e.key === 'Escape') navigate('/');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prevEl, nextEl, navigate]);

  useEffect(() => {
    if (!element) return;
    let active = true;
    setLoadingRemote(true);
    setBowser(null);
    setWiki(null);
    setPubChem([]);
    setImgIndex(0);

    Promise.all([
      fetchBowserinatorElement(element.atomicNumber),
      fetchWikipediaSummary(element.atomicNumber, element.name),
      fetchPubChemSections(element.atomicNumber),
    ]).then(([bData, wData, pData]) => {
      if (!active) return;
      setBowser(bData);
      setWiki(wData);
      setPubChem(pData);
      setLoadingRemote(false);
    });

    return () => {
      active = false;
    };
  }, [element]);

  if (!element) {
    return (
      <main className="detail-shell">
        <div className="detail-card">
          <h1>Element not found</h1>
          <p>No element matched atomic number "{atomicNumber}".</p>
          <Link to="/" className="btn-nav">← Back to Periodic Table</Link>
        </div>
      </main>
    );
  }

  const imageCandidates = buildImageCandidates(element.name, bowser, wiki);
  const activeImage = imageCandidates[imgIndex] ?? null;
  const densityUnit = element.stpPhase === 'gas' ? 'g/L' : 'g/cm³';
  const summaryText = wiki?.extract || bowser?.summary || element.everydayUse;

  const nistUrl = `https://physics.nist.gov/PhysRefData/ASD/lines_form.html?spectra=${encodeURIComponent(element.symbol)}`;
  const pubChemUrl = `https://pubchem.ncbi.nlm.nih.gov/element/${element.atomicNumber}`;
  const wikiUrl =
    wiki?.content_urls?.desktop?.page ||
    bowser?.source ||
    `https://en.wikipedia.org/wiki/${encodeURIComponent(element.name)}`;

  return (
    <main className="detail-shell">
      <nav className="detail-topbar" aria-label="Element navigation">
        <Link to="/" className="btn-nav">← Periodic Table</Link>
        <div className="detail-pager">
          {prevEl ? (
            <Link to={`/element/${prevEl.atomicNumber}`} className="btn-nav">
              ← #{prevEl.atomicNumber} {prevEl.symbol}
            </Link>
          ) : (
            <span className="btn-nav btn-disabled">← Start</span>
          )}
          {nextEl ? (
            <Link to={`/element/${nextEl.atomicNumber}`} className="btn-nav">
              #{nextEl.atomicNumber} {nextEl.symbol} →
            </Link>
          ) : (
            <span className="btn-nav btn-disabled">End →</span>
          )}
        </div>
      </nav>

      <div className="detail-layout">
        {/* Left Column: Visual specimen + Bohr + quick citations */}
        <aside className="detail-sidebar">
          <section className="detail-card hero-card">
            <div className="hero-header">
              <div>
                <span className="hero-z">Atomic Number {element.atomicNumber}</span>
                <h1 className="hero-title">
                  {element.name} <span className="hero-symbol">({element.symbol})</span>
                </h1>
              </div>
              <span className="hero-mass">{formatMass(element)}</span>
            </div>

            <div className="inspector-badges">
              <span className="category-pill">{CATEGORY_LABELS[element.category]}</span>
              <span className="flag-pill">{element.block}-block · P{element.period} · G{element.group}</span>
              {element.isCategoryPredicted && <span className="flag-pill">Predicted</span>}
              {element.isConfigException && <span className="flag-pill">Aufbau Exception</span>}
              {element.isRadioactive && <span className="flag-pill flag-warn">Radioactive</span>}
            </div>

            <figure className="specimen-figure">
              {activeImage ? (
                <>
                  <img
                    src={activeImage.url}
                    alt={activeImage.alt}
                    className="specimen-img"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgIndex((n) => n + 1)}
                  />
                  <figcaption className="specimen-caption">
                    <strong>Source:</strong>{' '}
                    {activeImage.sourceUrl ? (
                      <a href={activeImage.sourceUrl} target="_blank" rel="noreferrer">
                        {activeImage.sourceLabel}
                      </a>
                    ) : (
                      activeImage.sourceLabel
                    )}
                    {activeImage.attribution && (
                      <span className="specimen-attr"> · {activeImage.attribution}</span>
                    )}
                  </figcaption>
                </>
              ) : (
                <div className="specimen-fallback">
                  <span className="fallback-sym">{element.symbol}</span>
                  <span className="fallback-z">Z = {element.atomicNumber}</span>
                  <p>
                    {loadingRemote
                      ? 'Fetching specimen photograph…'
                      : 'No verified macroscopic sample photograph available.'}
                  </p>
                </div>
              )}
            </figure>

            <div className="detail-bohr">
              <BohrModel
                atomicNumber={element.atomicNumber}
                symbol={element.symbol}
                shells={element.shells}
                size={148}
              />
              <span className="inspector-shells">
                Shells: {element.shells.join(', ')} (outer valence ring highlighted)
              </span>
            </div>

            <div className="external-links">
              <a href={pubChemUrl} target="_blank" rel="noreferrer" className="ext-chip">
                PubChem Record ↗
              </a>
              <a href={nistUrl} target="_blank" rel="noreferrer" className="ext-chip">
                NIST Atomic Spectra ↗
              </a>
              <a href={wikiUrl} target="_blank" rel="noreferrer" className="ext-chip">
                Wikipedia ↗
              </a>
              {bowser?.spectral_img && (
                <a href={bowser.spectral_img} target="_blank" rel="noreferrer" className="ext-chip">
                  Emission Spectrum Page ↗
                </a>
              )}
            </div>
          </section>
        </aside>

        {/* Right Column: University & Research Reference Data */}
        <div className="detail-main">
          <section className="detail-card">
            <h2 className="section-heading">Overview & Placement</h2>
            <p className="detail-prose">{summaryText}</p>
            <p className="detail-callout">{getPlacementExplainer(element)}</p>
            {element.placementNote && (
              <p className="inspector-note">{element.placementNote}</p>
            )}
          </section>

          <section className="detail-card">
            <h2 className="section-heading">Quantum & Electronic Structure</h2>
            <table className="data-table">
              <tbody>
                <tr>
                  <th>Abbreviated Configuration</th>
                  <td><code>{element.electronConfig}</code></td>
                </tr>
                <tr>
                  <th>Full Configuration</th>
                  <td><code>{bowser?.electron_configuration || 'Loading / see reference'}</code></td>
                </tr>
                <tr>
                  <th>Valence Electrons ({element.valenceBasis})</th>
                  <td>{element.valenceElectrons} (outer shell: {element.outerShellElectrons})</td>
                </tr>
                <tr>
                  <th>Common Oxidation States</th>
                  <td>{formatOxidationStates(element.oxidationStates)}</td>
                </tr>
                <tr>
                  <th>Electronegativity (Pauling)</th>
                  <td>{element.electronegativityPauling?.toFixed(2) ?? 'N/A'}</td>
                </tr>
                <tr>
                  <th>Electron Affinity</th>
                  <td>
                    {bowser?.electron_affinity != null
                      ? `${bowser.electron_affinity} kJ/mol`
                      : 'N/A'}
                  </td>
                </tr>
                <tr>
                  <th>1st Ionization Energy</th>
                  <td>{formatMetric(element.firstIonizationKjMol, 'kJ/mol')}</td>
                </tr>
                <tr>
                  <th>Atomic Radius ({dataset.metadata.radiusType})</th>
                  <td>{formatMetric(element.atomicRadiusPm, 'pm')}</td>
                </tr>
              </tbody>
            </table>

            {bowser && bowser.ionization_energies.length > 0 && (
              <>
                <h3 className="sub-heading">Successive Ionization Energies</h3>
                <IonizationChart energies={bowser.ionization_energies} symbol={element.symbol} />
                <div className="ie-table-scroll">
                  <table className="data-table compact-table">
                    <thead>
                      <tr>
                        {bowser.ionization_energies.slice(0, 12).map((_, i) => (
                          <th key={i}>IE{i + 1}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        {bowser.ionization_energies.slice(0, 12).map((val, i) => (
                          <td key={i}>{Math.round(val)}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <section className="detail-card">
            <h2 className="section-heading">Physical, Thermodynamic & Discovery Data</h2>
            <table className="data-table">
              <tbody>
                <tr>
                  <th>Standard State (298.15 K)</th>
                  <td>{PHASE_LABELS[element.stpPhase]}</td>
                </tr>
                <tr>
                  <th>Appearance</th>
                  <td>{bowser?.appearance || 'N/A'}</td>
                </tr>
                <tr>
                  <th>Density</th>
                  <td>{bowser?.density != null ? `${bowser.density} ${densityUnit}` : 'N/A'}</td>
                </tr>
                <tr>
                  <th>Melting Point</th>
                  <td>{formatKelvinAndC(element.meltingPointK ?? bowser?.melt ?? null)}</td>
                </tr>
                <tr>
                  <th>Boiling Point</th>
                  <td>{formatKelvinAndC(element.boilingPointK ?? bowser?.boil ?? null)}</td>
                </tr>
                <tr>
                  <th>Molar Heat Capacity</th>
                  <td>{bowser?.molar_heat != null ? `${bowser.molar_heat} J/(mol·K)` : 'N/A'}</td>
                </tr>
                <tr>
                  <th>Discovered By</th>
                  <td>{bowser?.discovered_by || 'N/A'}</td>
                </tr>
                <tr>
                  <th>Named By</th>
                  <td>{bowser?.named_by || 'N/A'}</td>
                </tr>
                <tr>
                  <th>Primary Applications</th>
                  <td>{element.everydayUse}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="detail-card">
            <h2 className="section-heading">PubChem Research Annotations</h2>
            {loadingRemote && <p className="muted-inline">Loading live PubChem data…</p>}
            {!loadingRemote && pubChem.length === 0 && (
              <p className="muted-inline">
                Live PubChem annotations are temporarily unavailable (offline or rate-limited).{' '}
                <a href={pubChemUrl} target="_blank" rel="noreferrer">
                  Open the full PubChem record directly ↗
                </a>
              </p>
            )}
            {pubChem.map((section) => (
              <details key={section.heading} className="research-accordion" open>
                <summary>{section.heading}</summary>
                <table className="data-table compact-table">
                  <tbody>
                    {section.fields.map((f, idxField) => (
                      <tr key={`${f.label}-${idxField}`}>
                        <th>{f.label}</th>
                        <td>{f.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}