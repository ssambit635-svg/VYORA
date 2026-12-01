import { AlertTriangle, CheckCircle2, Download, FileJson, ImageDown, Map, RotateCcw, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import type { InferenceResult } from '../types'
import { ComparisonSlider } from './ComparisonSlider'
import { IntelligenceSummary } from './IntelligenceSummary'
import { ResultLayerStudio } from './ResultLayerStudio'
import { SARInspectionTools } from './SARInspectionTools'

interface Props {
  result: InferenceResult
  onReset: () => void
}

type ResultView = 'compare' | 'layers' | 'sar' | 'details'

const resultViews: { id: ResultView; label: string }[] = [
  { id: 'compare', label: 'Compare' },
  { id: 'layers', label: 'Layer views' },
  { id: 'sar', label: 'SAR inspection' },
  { id: 'details', label: 'Diagnostics & exports' },
]

export function ResultWorkspace({ result, onReset }: Props) {
  const [showConfidence, setShowConfidence] = useState(false)
  const [position, setPosition] = useState(50)
  const [activeView, setActiveView] = useState<ResultView>('compare')
  const conf = result.confidence_summary
  const isDev = result.mode === 'development'
  const isPngPrototype = result.model_version.includes('paired-png-prototype')
  const isLegacyPngDirection = result.model_version.includes('paired-png-prototype-v0.1')

  return (
    <section className="results-section" aria-labelledby="results-title">
      <div className="results-head">
        <div>
          <span className="step-tag">03 / RESULT</span>
          <h2 id="results-title">Interpretation workspace</h2>
          <p className="muted">{result.source.name} · {result.model_version}</p>
        </div>
        <button className="ghost-btn" onClick={onReset}><RotateCcw size={15} /> New scene</button>
      </div>

      <div className={`mode-banner compact-mode ${isDev || isLegacyPngDirection ? 'dev' : 'model'}`} role="note">
        {isDev || isLegacyPngDirection ? <AlertTriangle size={17} /> : <ShieldCheck size={17} />}
        <div>
          <strong>{isDev ? 'Development mode · not AI inference' : isLegacyPngDirection ? 'Legacy checkpoint · wrong training direction' : 'Model checkpoint · AI inference'}</strong>
          <span>{isDev
            ? 'Fixed hand-authored rules; no trained model or accuracy claim.'
            : isLegacyPngDirection
              ? 'Legacy A-to-B checkpoint is not a valid colour-recovery result.'
              : isPngPrototype
                ? `Paired grayscale PNG input · ${result.model_version}; not separate VV/VH data.`
                : `Local checkpoint ${result.model_version}; consistency is not calibrated uncertainty.`}
          </span>
        </div>
      </div>

      <div className="result-view-tabs" role="tablist" aria-label="Result views">
        {resultViews.map(({ id, label }) => <button
          key={id}
          id={`result-tab-${id}`}
          className={activeView === id ? 'is-active' : ''}
          type="button"
          role="tab"
          aria-selected={activeView === id}
          aria-controls={`result-panel-${id}`}
          onClick={() => setActiveView(id)}
        >{label}</button>)}
      </div>

      {activeView === 'compare' && <div id="result-panel-compare" className="results-overview-grid" role="tabpanel" aria-labelledby="result-tab-compare">
        <div className="compare-shell panel">
          <div className="compare-toolbar">
            <div><strong>Before / after</strong><span>Drag the handle to compare</span></div>
            <label className="switch">
              <input type="checkbox" checked={showConfidence} onChange={(event) => setShowConfidence(event.target.checked)} />
              <span className="switch-track" aria-hidden="true"><span /></span>
              <span className="switch-label">Overlay consistency</span>
            </label>
          </div>
          <ComparisonSlider
            inputUrl={result.urls.input}
            colourUrl={result.urls.colour}
            confidenceUrl={result.urls.confidence}
            showConfidence={showConfidence}
            position={position}
            onPosition={setPosition}
            inputLabel={result.input.distinct_channels ? 'VV/VH INPUT' : result.input.input_kind?.startsWith('single-channel') ? 'GRAYSCALE PREVIEW' : 'BAND INPUT'}
            outputLabel={isPngPrototype ? 'MODEL ESTIMATE' : 'INTERPRETATION'}
          />
          <div className="compare-foot">
            <div className={`legend ${showConfidence ? 'visible' : ''}`}>
              <span><i className="swatch low" /> Lower &lt;45% · {conf.low_pct}%</span>
              <span><i className="swatch mid" /> Moderate · {conf.medium_pct}%</span>
              <span><i className="swatch high" /> Higher ≥70% · {conf.high_pct}%</span>
            </div>
            <span className="muted small">Touch, mouse or arrow keys</span>
          </div>
        </div>
        <aside className="results-overview-side">
          <IntelligenceSummary result={result} />
          <div className="results-quick-stats">
            <div><span>Structure proxy</span><strong>{(result.metrics.input_output_edge_agreement_proxy * 100).toFixed(0)}%</strong></div>
            <div><span>Mean consistency</span><strong>{(conf.mean * 100).toFixed(0)}%</strong></div>
            <p>Computed image cues only—not accuracy, ground truth or hazard alerts.</p>
          </div>
        </aside>
      </div>}

      {activeView === 'layers' && <div id="result-panel-layers" className="result-view-panel" role="tabpanel" aria-labelledby="result-tab-layers">
        <ResultLayerStudio result={result} />
      </div>}

      {activeView === 'sar' && <div id="result-panel-sar" className="result-view-panel" role="tabpanel" aria-labelledby="result-tab-sar">
        <SARInspectionTools result={result} />
      </div>}

      {activeView === 'details' && <div id="result-panel-details" className="result-view-panel result-detail-grid" role="tabpanel" aria-labelledby="result-tab-details">
        <div className="panel side-panel">
          <h3>Run diagnostics</h3>
          <div className="stat-list">
            <div><span>Structure proxy</span><strong>{(result.metrics.input_output_edge_agreement_proxy * 100).toFixed(0)}%</strong></div>
            <div><span>Mean consistency</span><strong>{(conf.mean * 100).toFixed(0)}%</strong></div>
            <div><span>Held-out evaluation</span><strong className="warn-text">{result.metrics.held_out_evaluation === 'documented_200_tile_subset_geographic_independence_unverified' ? '200-tile subset; geography unverified' : 'Not evaluated for this checkpoint'}</strong></div>
          </div>
          <p className="micro-note">{result.metrics.edge_method}. Measured cues—not accuracy or ground truth.</p>
          <p className="micro-note">{confidenceText(result)}</p>
        </div>

        <div className="panel side-panel">
          <h3>Export result</h3>
          <p className="micro-note">{isPngPrototype
            ? 'Download the 256×256 model preview and JSON summary. This PNG has no map CRS/transform.'
            : 'GeoTIFF inputs can include an extent/CRS-preserving RGB preview; it is not a calibrated analytical product.'}</p>
          <div className="download-row">
            <a className="download-btn" href={result.urls.colour} download={`vyora-${result.result_id.slice(0, 8)}.png`}><ImageDown size={17} /> Output PNG <Download size={14} /></a>
            <a className="download-btn secondary" href={result.urls.json} download={`vyora-${result.result_id.slice(0, 8)}.json`}><FileJson size={17} /> Result JSON <Download size={14} /></a>
            {result.urls.geotiff && <a className="download-btn secondary" href={result.urls.geotiff} download={`vyora-${result.result_id.slice(0, 8)}.tif`}><Map size={17} /> GeoTIFF preview <Download size={14} /></a>}
          </div>
        </div>
        <div className="disclaimer-box result-disclaimer">
          <CheckCircle2 size={17} />
          <p>{result.disclaimer}</p>
        </div>
      </div>}
    </section>
  )
}

function confidenceText(result: InferenceResult): string {
  if (result.confidence_method.toLowerCase().includes('hand-authored')) {
    return 'This consistency score comes from hand-authored rules. It is not learned-model uncertainty.'
  }
  return 'Consistency is agreement between original and flipped-view predictions. It is not calibrated uncertainty or real-world certainty.'
}
