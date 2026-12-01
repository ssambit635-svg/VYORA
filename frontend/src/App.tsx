import { ArrowRight, CircleAlert, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fetchHealth, fetchScenes, runInference } from './api/client'
import { AppHeader } from './components/AppHeader'
import { CosmicBackground } from './components/CosmicBackground'
import { DemoAccessPage } from './components/DemoAccessPage'
import { LandingPage } from './components/LandingPage'
import { MethodSection } from './components/MethodSection'
import { OverviewPage } from './components/OverviewPage'
import { PrivacyConsent } from './components/PrivacyConsent'
import { ProcessingState } from './components/ProcessingState'
import { ResultWorkspace } from './components/ResultWorkspace'
import { SceneLibraryPage } from './components/SceneLibraryPage'
import { SiteFooter } from './components/SiteFooter'
import type { SiteTheme } from './components/SiteFooter'
import { StatusPage } from './components/StatusPage'
import { UploadDropzone } from './components/UploadDropzone'
import type { DemoScene, Health, InferenceResult } from './types'

type WorkspacePage = 'overview' | 'analyse' | 'scenes' | 'method'
type Screen = 'landing' | 'access' | 'workspace' | 'status'
const SESSION_KEY = 'vyora-local-demo-session'

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => window.location.hash === '#status' ? 'status' : sessionStorage.getItem(SESSION_KEY) === 'active' ? 'workspace' : 'landing')
  const [statusReturnScreen, setStatusReturnScreen] = useState<'landing' | 'workspace'>('landing')
  const [theme, setTheme] = useState<SiteTheme>(() => localStorage.getItem('vyora-theme') === 'light' ? 'light' : 'dark')
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark')
  const [page, setPage] = useState<WorkspacePage>('overview')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [earthControl, setEarthControl] = useState<{ action: 'zoom-in' | 'zoom-out' | 'reset'; sequence: number }>({ action: 'reset', sequence: 0 })
  const [health, setHealth] = useState<Health | null>(null)
  const [scenes, setScenes] = useState<DemoScene[]>([])
  const [selectedScene, setSelectedScene] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<InferenceResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const resultsRef = useRef<HTMLDivElement>(null)
  const pngPrototype = health?.input_representation.startsWith('grayscale_') ?? false

  function controlEarth(action: 'zoom-in' | 'zoom-out' | 'reset') {
    setPage('overview')
    setEarthControl((current) => ({ action, sequence: current.sequence + 1 }))
    window.setTimeout(() => document.querySelector('.ops-earth-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }

  function openStatus() {
    if (screen !== 'status') setStatusReturnScreen(screen === 'workspace' ? 'workspace' : 'landing')
    window.history.pushState({ vyoraScreen: 'status' }, '', `${window.location.pathname}${window.location.search}#status`)
    setScreen('status')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function returnFromStatus() {
    const destination = statusReturnScreen
    window.history.replaceState({ vyoraScreen: destination }, '', `${window.location.pathname}${window.location.search}${destination === 'workspace' ? '#overview' : '#home'}`)
    setScreen(destination)
  }

  function returnHomeFromStatus() {
    sessionStorage.removeItem(SESSION_KEY)
    window.history.replaceState({ vyoraScreen: 'landing' }, '', `${window.location.pathname}${window.location.search}#home`)
    setScreen('landing')
    setPage('overview')
  }

  useEffect(() => {
    const syncStatusRoute = () => {
      if (window.location.hash === '#status') setScreen('status')
      else if (screen === 'status') setScreen(statusReturnScreen)
    }
    window.addEventListener('popstate', syncStatusRoute)
    return () => window.removeEventListener('popstate', syncStatusRoute)
  }, [screen, statusReturnScreen])

  useEffect(() => {
    localStorage.setItem('vyora-theme', theme)
  }, [theme])

  useEffect(() => {
    fetchHealth().then(setHealth).catch(() => setError('Cannot reach the API. Check that the service is running and, on Vercel, configure VITE_API_BASE_URL to its HTTPS origin.'))
    fetchScenes().then(setScenes).catch(() => setError('Demo scenes could not be loaded.'))
  }, [])

  function enterDemo() {
    if (window.location.hash === '#status') window.history.replaceState({ vyoraScreen: 'workspace' }, '', `${window.location.pathname}${window.location.search}#overview`)
    sessionStorage.setItem(SESSION_KEY, 'active')
    setScreen('workspace')
    setPage('overview')
    setError('')
  }

  function exitDemo() {
    sessionStorage.removeItem(SESSION_KEY)
    window.history.replaceState({ vyoraScreen: 'landing' }, '', `${window.location.pathname}${window.location.search}#home`)
    setScreen('landing')
    setPage('overview')
    setResult(null)
    setFile(null)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function chooseScene(sceneId: string) {
    setSelectedScene(sceneId)
    setFile(null)
    setError('')
    setPage('analyse')
  }

  async function interpret() {
    if (!file && !selectedScene) {
      setError('Choose a demo scene or upload a SAR image first.')
      return
    }
    setError('')
    setLoading(true)
    setResult(null)
    try {
      const response = await runInference(file ? { file } : { sceneId: selectedScene! })
      setResult(response)
      window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Inference failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell" data-theme={theme} data-sidebar-collapsed={sidebarCollapsed}>
      <CosmicBackground />
      <div className="app-shell-content">
        <AppHeader
          signedIn={screen === 'workspace'}
          access={screen === 'access' || screen === 'status'}
          animateText={screen === 'landing'}
          activePage={page}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((current) => !current)}
          onEarthControl={controlEarth}
          onNavigate={setPage}
          onEnter={() => setScreen('access')}
          onBack={() => screen === 'status' ? returnFromStatus() : setScreen('landing')}
          onSignOut={exitDemo}
          onOpenStatus={openStatus}
        />

        {screen === 'landing' && <LandingPage health={health} onEnter={() => setScreen('access')} theme={theme} onToggleTheme={toggleTheme} onOpenStatus={openStatus} />}
        {screen === 'access' && <DemoAccessPage onContinue={enterDemo} onBack={() => setScreen('landing')} />}
        {screen === 'status' && <>
          <StatusPage onBack={returnFromStatus} />
          <SiteFooter statusPage runnerLabel={health ? health.mode.toUpperCase() : 'API CHECKING'} theme={theme} onToggleTheme={toggleTheme} onOpenStatus={openStatus} onBackHome={returnHomeFromStatus} onEnter={() => setScreen('access')} />
        </>}
        {screen === 'workspace' && <div className="workspace-content">
          {page === 'overview' && <OverviewPage health={health} result={result} onNavigate={setPage} earthControlCommand={earthControl} />}
          {page === 'scenes' && <SceneLibraryPage scenes={scenes} onAnalyse={chooseScene} />}
          {page === 'method' && <div className="workspace-method"><div className="workspace-page method-intro"><span className="section-kicker">METHOD & LIMITS</span><h1>Every step stays inspectable.</h1><p>Read how this prototype handles inputs, consistency cues and the boundaries of its outputs.</p></div><MethodSection health={health} /></div>}
          {page === 'analyse' && <main className="workspace-page analysis-page">
            <div className="page-title-row analysis-title">
              <div><span className="section-kicker">ANALYSIS WORKSPACE</span><h1>Compare the signal with its estimate.</h1><p>Keep the source visible. Treat the output as an estimate, not ground truth or a hazard alert.</p></div>
              {health && <span className={`analysis-mode ${health.is_ai_inference ? 'model' : ''}`}>{health.is_ai_inference ? 'CHECKPOINT INFERENCE' : 'DEVELOPMENT MODE'}</span>}
            </div>
            <div className="analysis-grid">
              <div className="analysis-input-column">
                {!pngPrototype && <>
                  <section className="selected-input-panel data-card">
                    <span className="card-eyebrow">SCENE INPUT</span>
                    <strong>{scenes.find((scene) => scene.id === selectedScene)?.name ?? 'No scene selected'}</strong>
                    <p>{scenes.find((scene) => scene.id === selectedScene)?.description ?? 'Choose a prepared scene from the Scenes tab, or upload an image below.'}</p>
                    <button className="text-link" onClick={() => setPage('scenes')}>Open scene library <ArrowRight size={14} /></button>
                  </section>
                  <div className="or-divider"><span>OR UPLOAD</span></div>
                </>}
                <UploadDropzone file={file} onFile={(selected) => { setFile(selected); if (selected) setError('') }} onError={setError} disabled={loading} pngPrototype={pngPrototype} />
                {error && <div className="error-box" role="alert"><CircleAlert size={17} /><span>{error}</span></div>}
                <button className="button-primary interpret-btn" onClick={interpret} disabled={loading || (!file && !selectedScene)}>
                  {loading ? 'Interpreting…' : 'Interpret scene'} <ArrowRight size={16} />
                </button>
                <p className="form-note">Uploaded bytes are processed in memory. No map coordinates are inferred from a PNG.</p>
              </div>
              <div className="analysis-output-column" ref={resultsRef}>
                {loading ? <ProcessingState sourceName={file?.name ?? scenes.find((scene) => scene.id === selectedScene)?.name ?? 'Selected scene'} /> : result ? (
                  <ResultWorkspace result={result} onReset={() => { setResult(null); setFile(null) }} />
                ) : <div className="analysis-empty data-card">
                  <div className="empty-mark"><Upload size={20} /></div><span className="card-eyebrow">READY WHEN YOU ARE</span><h2>Your result will appear here.</h2><p>Choose a scene or upload a supported image, then run one interpretation. Results and measured values appear in this panel.</p>
                  <div className="empty-hints"><span>Before / after</span><span>Consistency cue</span><span>PNG + JSON export</span></div>
                </div>}
              </div>
            </div>
          </main>}
        </div>}
      </div>
      <PrivacyConsent />
    </div>
  )
}
