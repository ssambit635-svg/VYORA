import { Activity, ArrowLeft, Check, CircleAlert, Globe2, Layers3, Radio, RefreshCw, WifiOff } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { fetchHealth, fetchScenes } from '../api/client'
import type { Health } from '../types'

type CheckState = 'checking' | 'operational' | 'unavailable'

interface Props {
  onBack: () => void
}

function StateIcon({ state }: { state: CheckState }) {
  if (state === 'checking') return <Activity size={16} className="status-icon-checking" aria-hidden="true" />
  if (state === 'operational') return <Check size={16} aria-hidden="true" />
  return <WifiOff size={16} aria-hidden="true" />
}

export function StatusPage({ onBack }: Props) {
  const [apiState, setApiState] = useState<CheckState>('checking')
  const [scenesState, setScenesState] = useState<CheckState>('checking')
  const [health, setHealth] = useState<Health | null>(null)
  const [sceneCount, setSceneCount] = useState<number | null>(null)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const refresh = useCallback(async () => {
    setRefreshing(true)
    setApiState('checking')
    setScenesState('checking')

    const [healthResult, scenesResult] = await Promise.allSettled([fetchHealth(), fetchScenes()])
    if (healthResult.status === 'fulfilled' && healthResult.value.status === 'ok') {
      setHealth(healthResult.value)
      setApiState('operational')
    } else {
      setHealth(null)
      setApiState('unavailable')
    }
    if (scenesResult.status === 'fulfilled') {
      setSceneCount(scenesResult.value.length)
      setScenesState('operational')
    } else {
      setSceneCount(null)
      setScenesState('unavailable')
    }
    setLastChecked(new Date())
    setRefreshing(false)
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  const overall: CheckState = apiState === 'checking' || scenesState === 'checking'
    ? 'checking'
    : apiState === 'operational' && scenesState === 'operational' ? 'operational' : 'unavailable'
  const formattedCheck = lastChecked
    ? new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(lastChecked)
    : 'Checking now…'
  const runnerLabel = health
    ? health.is_ai_inference ? `Checkpoint · ${health.model_version}` : 'Development rules · not trained-model inference'
    : apiState === 'checking' ? 'Checking API…' : 'No API response'
  const runnerState: CheckState = !health
    ? apiState
    : 'operational'

  return (
    <main className="workspace-page status-page" aria-labelledby="status-page-title">
      <section className="status-page-hero">
        <span className="section-kicker"><Activity size={13} /> SYSTEM STATUS</span>
        <div className="status-page-title-row">
          <div>
            <h1 id="status-page-title">Vyora status</h1>
            <p>Live checks from this browser for the app API and demo-scene catalog.</p>
          </div>
          <button className="button-secondary status-refresh" onClick={() => void refresh()} disabled={refreshing}>
            <RefreshCw size={15} className={refreshing ? 'status-refreshing' : ''} /> {refreshing ? 'Checking…' : 'Refresh checks'}
          </button>
        </div>
        <div className={`status-overall status-overall-${overall}`} role="status" aria-live="polite">
          <StateIcon state={overall} />
          <div><strong>{overall === 'checking' ? 'Checking services' : overall === 'operational' ? 'All checked services responding' : 'One or more services unavailable'}</strong>
            <span>Last checked: {formattedCheck}</span></div>
        </div>
      </section>

      <section className="status-service-list" aria-label="Service checks">
        <article className="status-service-card">
          <div className="status-service-icon"><Globe2 size={17} /></div>
          <div className="status-service-copy"><h2>Vyora web app</h2><p>The page loaded successfully in your browser.</p></div>
          <span className="status-service-state state-operational"><Check size={13} /> Operational</span>
        </article>
        <article className="status-service-card">
          <div className={`status-service-icon ${apiState === 'unavailable' ? 'state-icon-offline' : ''}`}><Radio size={17} /></div>
          <div className="status-service-copy"><h2>Inference API</h2><p>{health ? `Responding · ${health.mode} mode` : apiState === 'checking' ? 'Waiting for the health endpoint…' : 'The health endpoint did not respond.'}</p></div>
          <span className={`status-service-state state-${apiState}`}><StateIcon state={apiState} /> {apiState === 'checking' ? 'Checking' : apiState === 'operational' ? 'Operational' : 'Unavailable'}</span>
        </article>
        <article className="status-service-card">
          <div className={`status-service-icon ${scenesState === 'unavailable' ? 'state-icon-offline' : ''}`}><Layers3 size={17} /></div>
          <div className="status-service-copy"><h2>Demo scene catalog</h2><p>{sceneCount === null ? scenesState === 'checking' ? 'Checking the scene catalog…' : 'The scene catalog could not be loaded.' : `${sceneCount} prepared demo scenes available; these examples are synthetic.`}</p></div>
          <span className={`status-service-state state-${scenesState}`}><StateIcon state={scenesState} /> {scenesState === 'checking' ? 'Checking' : scenesState === 'operational' ? 'Operational' : 'Unavailable'}</span>
        </article>
        <article className="status-service-card">
          <div className={`status-service-icon ${runnerState === 'unavailable' ? 'state-icon-offline' : ''}`}><Activity size={17} /></div>
          <div className="status-service-copy"><h2>Inference runner</h2><p>{runnerLabel}</p></div>
          <span className={`status-service-state state-${runnerState}`}><StateIcon state={runnerState} /> {runnerState === 'checking' ? 'Checking' : runnerState === 'operational' ? health?.is_ai_inference ? 'Checkpoint active' : 'Development mode' : 'Unavailable'}</span>
        </article>
      </section>

      <aside className="status-page-note">
        <CircleAlert size={17} />
        <p>These are best-effort checks from your current browser session. They do not measure Vercel uptime, live satellite telemetry, model accuracy, or an official hazard-warning service.</p>
      </aside>
      <button className="status-back-link" onClick={onBack}><ArrowLeft size={14} /> Back to Vyora</button>
    </main>
  )
}
