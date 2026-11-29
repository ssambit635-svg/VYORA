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
const HERO_SCENES = ['SAR ORBIT CONCEPT', 'THERMAL CONCEPT', 'SAR GRAYSCALE', 'AI SCAN CONCEPT']
const HERO_IMAGES = [
  '/assets/hero-sequence/scene-01-sar-orbit.jpg',
  '/assets/hero-sequence/scene-02-thermal.jpg',
  '/assets/hero-sequence/scene-03-grayscale-sar.jpg',
  '/assets/hero-sequence/scene-04-ai-green-scan.jpg',
]

interface Props {
  health: Health | null
  onEnter: () => void
}

export function LandingPage({ health, onEnter }: Props) {
  const earthStageRef = useRef<HTMLElement>(null)
  const [earthReady, setEarthReady] = useState(false)
  const [heroScene, setHeroScene] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const earthObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEarthReady(true); earthObserver.disconnect() }
    }, { rootMargin: '240px' })
    if (earthStageRef.current) earthObserver.observe(earthStageRef.current)

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotionPreference = () => setReducedMotion(motionQuery.matches)
    syncMotionPreference()
    motionQuery.addEventListener('change', syncMotionPreference)
    return () => {
      earthObserver.disconnect()
      motionQuery.removeEventListener('change', syncMotionPreference)
    }
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const sceneTimer = window.setInterval(() => setHeroScene((scene) => (scene + 1) % HERO_IMAGES.length), 4000)
    return () => window.clearInterval(sceneTimer)
  }, [reducedMotion])

  return (
    <main className="public-page cinematic-landing" id="home">
      <section className="landing-journey" aria-label="Earth observation for careful interpretation">
        <div className="journey-sticky">
          <div className="hero-scene-images" aria-hidden="true">
            {HERO_IMAGES.map((image, index) => <img
              key={image}
              className={`hero-background-image ${heroScene === index ? 'is-active' : ''}`}
              src={image}
              alt=""
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />)}
          </div>
          <div className={`hero-video-overlays ${heroScene === 3 ? 'is-ai-scene' : ''}`} aria-hidden="true">
            <div className="hero-ai-grid" />
          </div>
          <div className="hero-scene-label" aria-live="off"><span>SCENE 0{heroScene + 1} / 04</span><strong>{HERO_SCENES[heroScene]}</strong></div>
          <div className="hero-visual-disclaimer">CINEMATIC CONCEPT SEQUENCE · NOT LIVE DATA</div>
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
        <div className="earth-section-sky" aria-hidden="true">
          <i className="earth-meteor earth-meteor-one" /><i className="earth-meteor earth-meteor-two" /><i className="earth-meteor earth-meteor-three" />
          <i className="earth-meteor earth-meteor-four" /><i className="earth-meteor earth-meteor-five" />
        </div>
        <div className="earth-astronaut" aria-hidden="true">
          <svg viewBox="0 0 100 112" role="presentation">
            <ellipse cx="51" cy="104" rx="23" ry="4" fill="#7ea7bc" opacity=".18" />
            <path d="M28 55c-8 2-13 8-13 17v10c0 5 4 8 8 6l12-7" fill="#d9e4e9" stroke="#839ba7" strokeWidth="2.5" />
            <path d="M72 54c9 2 14 9 14 18v8c0 5-4 8-8 6L67 77" fill="#d9e4e9" stroke="#839ba7" strokeWidth="2.5" />
            <path d="M35 65c0-8 7-13 16-13h1c10 0 17 6 17 15v18c0 6-6 10-17 10s-17-4-17-10z" fill="#f1f4f3" stroke="#9aadb4" strokeWidth="2.5" />
            <path d="M43 91l-2 9c0 4 5 6 11 6s11-2 11-6l-3-9" fill="#e2e9e9" stroke="#9aadb4" strokeWidth="2" />
            <rect x="39" y="61" width="25" height="18" rx="9" fill="#16303c" stroke="#b2d1dc" strokeWidth="2.5" />
            <path d="M44 66c3-3 8-4 13-2" fill="none" stroke="#b5e3f1" strokeWidth="2" strokeLinecap="round" opacity=".8" />
            <circle cx="50" cy="86" r="2.2" fill="#e9a781" />
            <path d="M31 63l-7 4v13l8 2M69 63l7 4v13l-8 2" fill="none" stroke="#cf744e" strokeWidth="3" strokeLinecap="round" />
            <path d="M40 100l-2 5M62 100l2 5" stroke="#d5e0e3" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="34" r="23" fill="#f3f5f1" stroke="#9aadb4" strokeWidth="2.5" />
            <path d="M30 33c1-14 10-22 21-22 12 0 20 9 20 22v4c-7-4-13-9-17-16-5 8-13 13-24 15z" fill="#e7ece9" stroke="#a3b4b8" strokeWidth="2" />
            <path d="M37 35c0-8 6-14 14-14s14 6 14 14-6 13-14 13-14-5-14-13" fill="#173442" stroke="#b6d2dc" strokeWidth="2.5" />
            <path d="M43 30c3-4 8-6 13-5" fill="none" stroke="#d4f1f8" strokeWidth="2.5" strokeLinecap="round" opacity=".9" />
            <path d="M67 57l8 4v14l-8 4" fill="#d9e3e4" stroke="#91a6ae" strokeWidth="2" />
            <path d="M41 57l9-5 10 5" fill="none" stroke="#a5b5b8" strokeWidth="2" />
          </svg>
        </div>
        <div className="earth-section-content">
          <div className="earth-section-visual">
            {earthReady ? <Suspense fallback={<div className="earth-section-placeholder">Loading interactive Earth…</div>}><InteractiveEarth scrollStageRef={earthStageRef} /></Suspense> : <div className="earth-section-placeholder">3D Earth loads as you reach this section.</div>}
            <span className="earth-section-coordinates">DRAG TO ROTATE <i /> VISUAL MODEL</span>
          </div>
          <div className="earth-section-copy"><span className="section-kicker">INTERACTIVE 3D EARTH · VISUAL CONTEXT</span><h2>A closer look at <em>the whole Earth.</em></h2><p>Rotate the globe to explore the day, night and cloud layers. Spacecraft and orbital paths are illustrative models, not live positions or mission data.</p><div className="earth-section-credits"><span><i /> NASA Earth textures</span><span><i /> GOES + Landsat 8 3D models</span><span><i /> Illustrative paths · not to scale</span></div></div>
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
