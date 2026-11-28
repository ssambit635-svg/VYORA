import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-600.css'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { Health } from '../types'
import { SiteFooter } from './SiteFooter'

const InteractiveEarth = lazy(() => import('./InteractiveEarth').then((module) => ({ default: module.InteractiveEarth })))
const InteractiveSatellite = lazy(() => import('./InteractiveSatellite').then((module) => ({ default: module.InteractiveSatellite })))

interface Props {
  health: Health | null
  onEnter: () => void
}

export function LandingPage({ health, onEnter }: Props) {
  const earthStageRef = useRef<HTMLElement>(null)
  const [earthReady, setEarthReady] = useState(false)

  useEffect(() => {
    const earthObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEarthReady(true); earthObserver.disconnect() }
    }, { rootMargin: '240px' })
    if (earthStageRef.current) earthObserver.observe(earthStageRef.current)
    return () => earthObserver.disconnect()
  }, [])

  return (
    <main className="public-page cinematic-landing" id="home">
      <section className="landing-journey" aria-label="Earth observation for careful interpretation">
        <div className="journey-sticky">
          <div className="journey-gridlines" aria-hidden="true" />
          <div className="journey-copy reveal-lines">
            <span className="hero-overline"><i /> EARTH OBSERVATION · MADE REVIEWABLE</span>
            <h1><span>Read the signal.</span><span>Keep the</span><span className="hero-accent">evidence.</span></h1>
            <p>Satellite image interpretation with the source, model estimate and human review kept in the same frame.</p>
            <div className="journey-actions">
              <button className="button-primary" onClick={onEnter}>Explore the workspace <ArrowRight size={16} /></button>
              <a className="journey-method-link" href="#earth-model">Explore Earth <ArrowDown size={14} /></a>
            </div>
            <div className="journey-footnote"><span>01 / 03</span><i /> LOCAL-FIRST IMAGE REVIEW</div>
          </div>
          <div className="journey-scroll-indicator"><span>SCROLL TO EXPLORE</span><i /></div>
          <div className="journey-vignette" aria-hidden="true" />
        </div>
      </section>

      <section className="landing-earth-section" id="earth-model" ref={earthStageRef} aria-label="Interactive Earth model">
        <div className="earth-section-copy"><span className="section-kicker">INTERACTIVE 3D EARTH · VISUAL CONTEXT</span><h2>A closer look at<br /><em>the whole Earth.</em></h2><p>Rotate this 3D scene to explore the day, night and cloud layers. The spacecraft and orbital paths are illustrative models, not live positions or mission data.</p><div className="earth-section-credits"><span><i /> NASA Earth textures</span><span><i /> GOES + Landsat 8 3D models</span><span><i /> Illustrative paths · not to scale</span></div></div>
        <div className="earth-section-visual">
          {earthReady ? <Suspense fallback={<div className="earth-section-placeholder">Loading interactive Earth…</div>}><InteractiveEarth scrollStageRef={earthStageRef} /></Suspense> : <div className="earth-section-placeholder">3D Earth loads as you reach this section.</div>}
          <span className="earth-section-coordinates">DRAG TO ROTATE <i /> SCROLL TO EXPLORE</span>
        </div>
      </section>

      <section className="satellite-exhibit" id="satellite-exhibit" aria-label="GOES spacecraft 3D model">
        <div className="satellite-exhibit-stage">
          <div className="satellite-exhibit-orbit satellite-exhibit-orbit-a" aria-hidden="true" />
          <div className="satellite-exhibit-orbit satellite-exhibit-orbit-b" aria-hidden="true" />
          <Suspense fallback={<div className="satellite-exhibit-loading">Loading GOES spacecraft model…</div>}>
            <InteractiveSatellite />
          </Suspense>
          <div className="satellite-exhibit-index"><span>OBJECT / 01</span><i /><strong>GOES SPACECRAFT</strong></div>
          <span className="satellite-exhibit-note">INTERACTIVE 3D MODEL · NO LIVE TELEMETRY · NOT TO SCALE</span>
        </div>
      </section>
      <SiteFooter runnerLabel={health ? health.mode.toUpperCase() : 'API CHECKING'} />
    </main>
  )
}
