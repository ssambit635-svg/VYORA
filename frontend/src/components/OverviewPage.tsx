import { ArrowRight, Activity, CalendarDays, Clock3, Gauge, Info, MapPin, Orbit, Radar, ShieldAlert, Signal, Square, X } from 'lucide-react'
import { lazy, Suspense, useRef, useState } from 'react'
import type { EarthArea, EarthPoint } from './InteractiveEarth'
import type { Health, InferenceResult } from '../types'

const InteractiveEarth = lazy(() => import('./InteractiveEarth').then((module) => ({ default: module.InteractiveEarth })))
type Page = 'overview' | 'analyse' | 'scenes' | 'method'
interface Props {
  health: Health | null
  result: InferenceResult | null
  onNavigate: (page: Page) => void
  earthControlCommand: { action: 'zoom-in' | 'zoom-out' | 'reset'; sequence: number }
}

type DonutSlice = { value: number; label: string; tone: 'dark' | 'mid' | 'light' }

const GIBS_LAYER = 'VIIRS_SNPP_CorrectedReflectance_TrueColor'
function gibsTile(point: EarthPoint, area?: EarthArea | null) {
  const span = area ? Math.max(area.north - area.south, area.east - area.west) : 4
  const zoom = Math.min(8, Math.max(3, Math.floor(Math.log2(180 / Math.max(.15, span))) - 1))
  const size = 2 ** zoom
  const x = Math.min(size - 1, Math.max(0, Math.floor(((point.lon + 180) / 360) * size)))
  const latitude = Math.max(-85.0511, Math.min(85.0511, point.lat)) * Math.PI / 180
  const y = Math.min(size - 1, Math.max(0, Math.floor((1 - Math.asinh(Math.tan(latitude)) / Math.PI) / 2 * size)))
  return { zoom, x, y }
}
function daysAgoIso(days: number) { return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10) }
function formatCoordinate(value: number, positive: string, negative: string) { return `${Math.abs(value).toFixed(4)}° ${value >= 0 ? positive : negative}` }

function GibsPreview({ point, area }: { point: EarthPoint; area: EarthArea | null }) {
  const tile = gibsTile(point, area)
  const dates = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14].map(daysAgoIso)
  const [dateIndex, setDateIndex] = useState(0)
  const [failed, setFailed] = useState(false)
  const date = dates[Math.min(dateIndex, dates.length - 1)]
  const imageUrl = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${GIBS_LAYER}/default/${date}/GoogleMapsCompatible_Level9/${tile.zoom}/${tile.y}/${tile.x}.jpg`
  const tileCount = 2 ** tile.zoom
  const tilePosition = (lat: number, lon: number) => ({
    x: ((lon + 180) / 360) * tileCount - tile.x,
    y: (1 - Math.asinh(Math.tan(Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI / 180)) / Math.PI) / 2 * tileCount - tile.y,
  })
  const northwest = area ? tilePosition(area.north, area.west) : null
  const southeast = area ? tilePosition(area.south, area.east) : null
  const squareStyle = northwest && southeast ? { left: `${northwest.x * 100}%`, top: `${northwest.y * 100}%`, width: `${(southeast.x - northwest.x) * 100}%`, height: `${(southeast.y - northwest.y) * 100}%` } : undefined
  return <div className="earth-imagery-tile">
    {!failed ? <img src={imageUrl} alt={`NASA VIIRS true-color satellite imagery around ${formatCoordinate(point.lat, 'N', 'S')}, ${formatCoordinate(point.lon, 'E', 'W')} dated ${date}`} onLoad={() => setFailed(false)} onError={() => { if (dateIndex < dates.length - 1) setDateIndex((index) => index + 1); else setFailed(true) }} /> : <div className="earth-imagery-fallback"><Info size={17} /><span>NASA imagery tile is unavailable for this spot right now. Try another location or check the connection.</span></div>}
    {!failed && area && squareStyle && <div className="earth-imagery-square" style={squareStyle} aria-label="Selected area bounds on the imagery tile" />}
    {!failed && <span className="earth-tile-date"><CalendarDays size={12} /> {date} UTC</span>}
    <div className="earth-tile-caption"><span>NASA GIBS · VIIRS TRUE COLOR</span><span>Zoom {tile.zoom}</span></div>
  </div>
}

function PieChart({ slices, ariaLabel }: { slices: DonutSlice[]; ariaLabel: string }) {
  let startAngle = -Math.PI / 2
  return <svg className="ops-pie" viewBox="0 0 100 100" role="img" aria-label={ariaLabel}>
    {slices.map((slice, index) => {
      const value = Math.max(0, Math.min(100, slice.value))
      const angle = Math.PI * 2 * value / 100
      const endAngle = startAngle + angle
      const startX = 50 + 42 * Math.cos(startAngle)
      const startY = 50 + 42 * Math.sin(startAngle)
      const endX = 50 + 42 * Math.cos(endAngle)
      const endY = 50 + 42 * Math.sin(endAngle)
      const path = value >= 99.99 ? '' : `M 50 50 L ${startX} ${startY} A 42 42 0 ${angle > Math.PI ? 1 : 0} 1 ${endX} ${endY} Z`
      startAngle = endAngle
      return value >= 99.99
        ? <circle key={`${slice.label}-${index}`} className={`ops-pie-slice tone-${slice.tone}`} cx="50" cy="50" r="42" />
        : value > 0 ? <path key={`${slice.label}-${index}`} className={`ops-pie-slice tone-${slice.tone}`} d={path} /> : null
    })}
  </svg>
}

function DonutChart({ slices, centerValue, centerLabel, ariaLabel }: { slices: DonutSlice[]; centerValue: string; centerLabel: string; ariaLabel: string }) {
  const radius = 39
  const circumference = 2 * Math.PI * radius
  let offset = 0
  return <div className="ops-donut-wrap">
    <svg className="ops-donut" viewBox="0 0 100 100" role="img" aria-label={ariaLabel}>
      <circle className="ops-donut-track" cx="50" cy="50" r={radius} />
      {slices.map((slice, index) => {
        const value = Math.max(0, Math.min(100, slice.value))
        const length = circumference * value / 100
        const dashOffset = -offset
        offset += length
        return <circle key={`${slice.label}-${index}`} className={`ops-donut-segment tone-${slice.tone}`} cx="50" cy="50" r={radius} strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={dashOffset} />
      })}
    </svg>
    <span className="ops-donut-center"><strong>{centerValue}</strong><small>{centerLabel}</small></span>
  </div>
}

export function OverviewPage({ health, result, onNavigate, earthControlCommand }: Props) {
  const earthStageRef = useRef<HTMLElement>(null)
  const [selectedPoint, setSelectedPoint] = useState<EarthPoint | null>(null)
  const [selectedArea, setSelectedArea] = useState<EarthArea | null>(null)
  const [areaMode, setAreaMode] = useState(false)
  const modelState = health?.is_ai_inference ? 'Checkpoint inference' : health ? 'Development rules' : 'API unavailable'
  const channelStats = result?.input.channel_stats ?? []
  const modelVersion = health?.model_version ?? 'Not reported'
  return (
    <main className="workspace-page overview-page" id="overview" ref={earthStageRef}>
      <div className="ops-heading">
        <div><h1>Earth observation, <em>in context.</em></h1><p>Explore the 3D scene, inspect measured image statistics and review session state.</p></div>
        <div className="ops-heading-actions"><button className="button-primary compact-button" onClick={() => onNavigate('analyse')}><Radar size={15} /> Start an analysis <ArrowRight size={14} /></button></div>
      </div>

      <section className="ops-console-grid" aria-label="Interactive Earth and session controls">
        <article className="ops-earth-panel">
          <div className="ops-panel-top"><div><h2>Earth imagery explorer</h2></div><span className="illustration-tag"><i /> 3D GLOBE · IMAGERY PREVIEW</span></div>
          <div className="ops-earth-stage">
            <Suspense fallback={<div className="interactive-earth-loading">Loading 3D Earth…</div>}>
              <InteractiveEarth
                scrollStageRef={earthStageRef}
                enableScrollZoom
                showSatellites={false}
                enableSelection={areaMode}
                highlightPoint={selectedPoint}
                onLocationSelect={(point) => { setSelectedPoint(point); setSelectedArea(null); setAreaMode(false) }}
                onAreaSelect={(area) => { setSelectedPoint(area.center); setSelectedArea(area); setAreaMode(false) }}
                controlCommand={earthControlCommand}
              />
            </Suspense>
            <span className="ops-coordinate ops-coordinate-a">EARTH · 3D GLOBE</span>
            <div className="earth-selection-toolbar">
              <button type="button" className={areaMode ? 'is-active' : ''} onClick={() => setAreaMode((active) => !active)} aria-pressed={areaMode}><Square size={14} /> {areaMode ? 'Drag a square on Earth' : 'Select square'}</button>
              {selectedPoint && <button type="button" className="earth-clear-selection" onClick={() => { setSelectedPoint(null); setSelectedArea(null); setAreaMode(false) }} aria-label="Clear selected place"><X size={14} /> Clear</button>}
            </div>
          </div>
          <div className="ops-earth-footer"><span><Orbit size={13} /> Click a point for preview · drag to rotate · scroll to zoom</span><span>NASA imagery preview is dated, not live video</span></div>
          <section className="earth-selection-preview" aria-live="polite">
            {selectedPoint ? <>
              <div className="earth-preview-copy">
                <span className="earth-preview-kicker"><MapPin size={13} /> {selectedArea ? 'SELECTED SQUARE' : 'SELECTED LOCATION'}</span>
                <h3>{formatCoordinate(selectedPoint.lat, 'N', 'S')} · {formatCoordinate(selectedPoint.lon, 'E', 'W')}</h3>
                {selectedArea && <p>Square bounds: {formatCoordinate(selectedArea.north, 'N', 'S')} to {formatCoordinate(selectedArea.south, 'N', 'S')} · {formatCoordinate(selectedArea.west, 'E', 'W')} to {formatCoordinate(selectedArea.east, 'E', 'W')}</p>}
                <p>Imagery is a recent NASA VIIRS true-color preview. Acquisition date can lag and coverage varies by location.</p>
                <button className="earth-analysis-disabled" type="button" disabled title="Analysis is not enabled for map imagery previews">Analysis unavailable for map preview</button>
                <small>Area selection and imagery preview only. This prototype does not run analysis on NASA map tiles.</small>
              </div>
              <GibsPreview key={`${selectedPoint.lat.toFixed(3)}:${selectedPoint.lon.toFixed(3)}:${selectedArea ? 'area' : 'point'}`} point={selectedPoint} area={selectedArea} />
            </> : <div className="earth-preview-empty"><MapPin size={15} /><span>Click any visible point on the globe for coordinates and a recent imagery tile, or select a square first.</span></div>}
          </section>
        </article>

        <aside className="ops-side-stack" aria-label="Session and input profile">
          <article className="ops-status-panel">
            <div className="ops-panel-top compact"><div><h2>Review console</h2></div><span className="ops-status-icon"><Signal size={15} /></span></div>
            <div className="ops-status-feature"><span className="ops-status-pulse" /><div><strong>Local workspace</strong><small>No satellite telemetry connection</small></div></div>
            <div className="ops-divider" />
            <div className="ops-readout"><span>Inference runner</span><strong>{modelState}</strong></div>
            <div className="ops-readout"><span>Model version</span><strong className="mono-value">{modelVersion}</strong></div>
            <div className="ops-readout"><span>Checkpoint file</span><strong>{health ? (health.checkpoint_available ? 'Available' : 'Not loaded') : 'Not reported'}</strong></div>
            <p className="ops-honesty-note"><Info size={13} /> Status is reported by the local API; it is not a hazard alert.</p>
            <button className="ops-text-link" onClick={() => onNavigate('method')}>Method & limitations <ArrowRight size={13} /></button>
          </article>

          <article className="ops-asset-panel">
            <div className="ops-panel-top compact"><div><h2>{result ? result.source.name : 'No image in this session'}</h2></div><span className="ops-count">{result ? result.source.type.toUpperCase() : 'EMPTY'}</span></div>
            {result ? <>
              <div className="ops-readout"><span>Image dimensions</span><strong>{result.input.width} × {result.input.height}</strong></div>
              <div className="ops-readout"><span>Input kind</span><strong>{result.input.input_kind ?? `${result.input.channels} channel preview`}</strong></div>
              <div className="ops-readout"><span>Channels</span><strong>{result.input.polarizations?.join(' / ') ?? result.input.channels}</strong></div>
              <p className="ops-synthetic-note"><Info size={12} /> Pixel summaries below are image statistics, not accuracy scores.</p>
            </> : <>
              <p className="ops-input-empty">Open a scene from the Scenes tab or upload an image in Analyse. Scene selection lives in one place.</p>
              <button className="ops-text-link" onClick={() => onNavigate('scenes')}>Open scene library <ArrowRight size={13} /></button>
            </>}
          </article>
        </aside>
      </section>

      <section className="ops-measurements" aria-label="Measured session values">
        <article className="ops-measure-card"><span><Clock3 size={14} /> LAST RUN DURATION</span><strong>{result ? `${result.metrics.runtime_ms} ms` : '—'}</strong><small>{result ? 'Measured in this session' : 'No run recorded this session'}</small></article>
        <article className="ops-measure-card"><span><Gauge size={14} /> MEAN CONSISTENCY CUE</span><strong>{result ? `${(result.confidence_summary.mean * 100).toFixed(1)}%` : '—'}</strong><small>{result ? 'Not calibrated confidence' : 'Not measured'}</small></article>
        <article className="ops-measure-card"><span><Activity size={14} /> STRUCTURE PROXY</span><strong>{result ? `${(result.metrics.input_output_edge_agreement_proxy * 100).toFixed(1)}%` : '—'}</strong><small>{result ? 'Edge agreement, not accuracy' : 'Not measured'}</small></article>
        <article className="ops-measure-card"><span><Orbit size={14} /> INPUT PIXELS</span><strong>{result ? (result.input.width * result.input.height).toLocaleString() : '—'}</strong><small>{result ? `${result.input.width} × ${result.input.height} image` : 'No input measured'}</small></article>
      </section>

      <section className="ops-statistics" aria-label="Measured image statistics">
        <div className="ops-statistics-heading"><div><h2>Image statistics</h2></div><span className="ops-statistics-method">Output-map summaries · not real-world certainty</span></div>
        {result ? <div className="ops-statistics-grid">
          <article className="ops-stat-card ops-distribution-card">
            <div className="ops-stat-title"><div><h3>Consistency-map bands</h3></div></div>
            <p className="ops-stat-description">Pixel share by displayed consistency range—not probability of correctness.</p>
            <div className="ops-distribution-layout">
              <PieChart
                slices={[
                  { label: 'Low', value: result.confidence_summary.low_pct, tone: 'dark' },
                  { label: 'Medium', value: result.confidence_summary.medium_pct, tone: 'mid' },
                  { label: 'High', value: result.confidence_summary.high_pct, tone: 'light' },
                ]}
                ariaLabel={`Output pixel bands: low ${result.confidence_summary.low_pct.toFixed(1)} percent, medium ${result.confidence_summary.medium_pct.toFixed(1)} percent, high ${result.confidence_summary.high_pct.toFixed(1)} percent`}
              />
              <div className="ops-donut-legend">
                <span><i className="tone-dark" />LOW <b>{result.confidence_summary.low_pct.toFixed(1)}%</b><small>&lt; 45%</small></span>
                <span><i className="tone-mid" />MID <b>{result.confidence_summary.medium_pct.toFixed(1)}%</b><small>45–70%</small></span>
                <span><i className="tone-light" />HIGH <b>{result.confidence_summary.high_pct.toFixed(1)}%</b><small>≥ 70%</small></span>
              </div>
            </div>
            <small className="ops-stat-note">{result.confidence_summary.method_note}</small>
          </article>
          <article className="ops-stat-card ops-cue-card">
            <div className="ops-stat-title"><div><h3>Measured cues</h3></div></div>
            <p className="ops-stat-description">Independent image/model summaries. Neither is an accuracy estimate.</p>
            <div className="ops-cue-donuts">
              <div className="ops-cue-donut-item">
                <DonutChart
                  slices={[{ label: 'Mean consistency cue', value: result.confidence_summary.mean * 100, tone: 'light' }, { label: 'Remaining scale', value: 100 - result.confidence_summary.mean * 100, tone: 'dark' }]}
                  centerValue={`${(result.confidence_summary.mean * 100).toFixed(1)}%`}
                  centerLabel="MEAN CUE"
                  ariaLabel={`Mean consistency cue ${(result.confidence_summary.mean * 100).toFixed(1)} percent; not calibrated confidence`}
                />
                <strong>Mean consistency</strong><small>Not calibrated confidence</small>
              </div>
              <div className="ops-cue-donut-item">
                <DonutChart
                  slices={[{ label: 'Edge agreement proxy', value: result.metrics.input_output_edge_agreement_proxy * 100, tone: 'light' }, { label: 'Remaining scale', value: 100 - result.metrics.input_output_edge_agreement_proxy * 100, tone: 'dark' }]}
                  centerValue={`${(result.metrics.input_output_edge_agreement_proxy * 100).toFixed(1)}%`}
                  centerLabel="EDGE PROXY"
                  ariaLabel={`Input-output edge agreement proxy ${(result.metrics.input_output_edge_agreement_proxy * 100).toFixed(1)} percent; not accuracy`}
                />
                <strong>Structure proxy</strong><small>Edge agreement, not accuracy</small>
              </div>
            </div>
          </article>
          <article className="ops-stat-card ops-histogram-card">
            <div className="ops-stat-title"><div><h3>Channel distributions</h3></div><span className="ops-count">16 BINS</span></div>
            {channelStats.length ? channelStats.map((channel) => {
              const maxBin = Math.max(1, ...channel.histogram)
              return <div className="ops-channel-row" key={channel.label}>
                <strong className="ops-channel-name">{channel.label}</strong>
                <div className="ops-channel-histogram" role="img" aria-label={`${channel.label} 16-bin normalized pixel histogram`}>
                  {channel.histogram.map((count, index) => <i key={index} style={{ height: `${Math.max(3, count / maxBin * 100)}%` }} />)}
                </div>
                <span className="ops-channel-summary">p02 {channel.p02.toFixed(2)} · p50 {channel.p50.toFixed(2)} · p98 {channel.p98.toFixed(2)}</span>
              </div>
            }) : <p className="ops-no-stat">Channel percentiles were not returned for this input.</p>}
            <small className="ops-stat-note">Histogram bins use per-channel normalized image values.</small>
          </article>
        </div> : <div className="ops-stat-empty"><span>—</span><p>Run an image to populate pixel-band shares and per-channel histogram statistics. No sample values are shown as live data.</p></div>}
      </section>

      <section className="ops-latest-run">
        <div className="ops-latest-icon"><Radar size={17} /></div><div className="ops-latest-copy"><h2>{result ? 'Latest local interpretation' : 'Ready for image review'}</h2><p>{result ? `${result.source.name} · ${result.input.width} × ${result.input.height} · ${result.model_version}` : 'Choose a scene in the Scenes tab or upload a supported image to create a session result.'}</p></div>
        {result && <span className={`run-mode-badge ${result.is_ai_inference ? 'model' : ''}`}>{result.is_ai_inference ? 'MODEL INFERENCE' : 'DEVELOPMENT MODE'}</span>}
        <button className="button-secondary" onClick={() => onNavigate('analyse')}>{result ? 'Open result' : 'Start an analysis'} <ArrowRight size={14} /></button>
      </section>
      <p className="ops-footer-note"><ShieldAlert size={13} /> Earth textures and spacecraft are for visual context only; no live orbital position feed is connected.</p>
    </main>
  )
}
