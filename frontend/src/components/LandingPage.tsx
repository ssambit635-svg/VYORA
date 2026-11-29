import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-600.css'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { Health } from '../types'
import { SiteFooter } from './SiteFooter'
import type { SiteTheme } from './SiteFooter'

const InteractiveEarth = lazy(() => import('./InteractiveEarth').then((module) => ({ default: module.InteractiveEarth })))
const InteractiveSatellite = lazy(() => import('./InteractiveSatellite').then((module) => ({ default: module.InteractiveSatellite })))
const HERO_SCENES = ['SAR ORBIT CONCEPT', 'THERMAL CONCEPT', 'SAR GRAYSCALE', 'AI SCAN CONCEPT']
const HERO_IMAGES = [
  '/assets/hero-sequence/scene-01-sar-orbit.jpg',
  '/assets/hero-sequence/scene-02-thermal.jpg',
  '/assets/hero-sequence/scene-03-grayscale-sar.jpg',
  '/assets/hero-sequence/scene-04-ai-green-scan.jpg',
]
const CAPABILITIES = [
  { title: 'Explore demo scenes', description: 'Start with prepared SAR examples.', image: HERO_IMAGES[2], alt: 'Illustrative grayscale SAR image' },
  { title: 'Upload imagery', description: 'Review GeoTIFF, PNG or JPEG inputs.', image: HERO_IMAGES[0], alt: 'Illustrative satellite above Earth' },
  { title: 'Inspect an estimate', description: 'Compare the model result with its source.', image: HERO_IMAGES[3], alt: 'Illustrative green analysis scan' },
  { title: 'Export evidence', description: 'Download previews and a JSON summary.', image: HERO_IMAGES[1], alt: 'Illustrative thermal Earth image' },
]
const TRUST_CARDS = [
  { label: 'RUN MODE', title: 'Know what actually ran.', description: 'The API reports development rules or a local model checkpoint. Development mode is clearly labelled; it is not trained-model inference.', image: '/assets/transparency-scenes/mixed-event.png', alt: 'Synthetic grayscale SAR-style example with a river corridor and mixed terrain', scene: 'MIXED', kind: 'mode' },
  { label: 'INPUT PROVENANCE', title: 'The input sets the limits.', description: 'Use a two-band VV/VH GeoTIFF or a PNG/JPEG preview. A single-channel preview is duplicated for the input path—not genuine VV/VH.', image: '/assets/transparency-scenes/coastal-water.png', alt: 'Synthetic grayscale coastal-water demonstration tile', scene: 'COAST', kind: 'input' },
  { label: 'RUN DIAGNOSTICS', title: 'Metrics are not certainty.', description: 'Consistency and structure values describe diagnostics from a run. They are not calibrated confidence, accuracy, hazard probabilities, or validated classifications.', image: '/assets/transparency-scenes/built-up.png', alt: 'Synthetic grayscale built-up area demonstration tile', scene: 'BUILT-UP', kind: 'metrics' },
  { label: 'RESPONSIBLE USE', title: 'Explore imagery, not alerts.', description: 'Vyora has no live satellite telemetry and is not an official warning or hazard-detection system. Space visuals are illustrative.', image: '/assets/transparency-scenes/agriculture.png', alt: 'Synthetic grayscale agricultural fields demonstration tile', scene: 'FIELDS', kind: 'limits' },
]

function ShootingStar() {
  const [star, setStar] = useState<{ top: number; left: number; id: number } | null>(null)

  useEffect(() => {
    let showTimer = 0
    let hideTimer = 0
    let sequence = 0
    let alive = true
    const schedule = () => {
      showTimer = window.setTimeout(() => {
        if (!alive) return
        sequence += 1
        setStar({ top: 8 + Math.random() * 45, left: 38 + Math.random() * 52, id: sequence })
        hideTimer = window.setTimeout(() => {
          if (!alive) return
          setStar(null)
          schedule()
        }, 1200)
      }, 4000 + Math.random() * 6000)
    }
    schedule()
    return () => { alive = false; window.clearTimeout(showTimer); window.clearTimeout(hideTimer) }
  }, [])

  return star ? <i key={star.id} className="space-shooting-star" style={{ top: `${star.top}%`, left: `${star.left}%` }} aria-hidden="true" /> : null
}

interface Props {
  health: Health | null
  onEnter: () => void
  theme: SiteTheme
  onToggleTheme: () => void
  onOpenStatus: () => void
}

export function LandingPage({ health, onEnter, theme, onToggleTheme, onOpenStatus }: Props) {
  const earthStageRef = useRef<HTMLElement>(null)
  const trustSectionRef = useRef<HTMLElement>(null)
  const [earthReady, setEarthReady] = useState(false)
  const [trustCardsVisible, setTrustCardsVisible] = useState(false)
  const [heroScene, setHeroScene] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const earthObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEarthReady(true); earthObserver.disconnect() }
    }, { rootMargin: '240px' })
    if (earthStageRef.current) earthObserver.observe(earthStageRef.current)
    const trustObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setTrustCardsVisible(true); trustObserver.disconnect() }
    }, { threshold: .16, rootMargin: '0px 0px -50px 0px' })
    if (trustSectionRef.current) trustObserver.observe(trustSectionRef.current)

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotionPreference = () => setReducedMotion(motionQuery.matches)
    syncMotionPreference()
    motionQuery.addEventListener('change', syncMotionPreference)
    return () => {
      earthObserver.disconnect()
      trustObserver.disconnect()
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
        <div className="earth-section-sky" aria-hidden="true"><div className="earth-starfield" /><ShootingStar /></div>
        <div className="earth-section-content">
          <div className="earth-section-visual">
            {earthReady ? <Suspense fallback={<div className="earth-section-placeholder">Loading interactive Earth…</div>}><InteractiveEarth scrollStageRef={earthStageRef} showSatellites={false} /></Suspense> : <div className="earth-section-placeholder">3D Earth loads as you reach this section.</div>}
          </div>
          <div className="earth-section-copy"><h2><span>A closer look at</span><em>the whole Earth.</em></h2><p>Rotate the globe to explore the Earth in vivid detail.</p></div>
        </div>
      </section>

      <section className="satellite-exhibit" id="satellite-exhibit" aria-label="Satellite imagery and sensor types">
        <div className="satellite-exhibit-layout">
          <div className="satellite-exhibit-stage" aria-label="Interactive GOES spacecraft model">
            <Suspense fallback={<div className="satellite-exhibit-loading">Loading GOES spacecraft model…</div>}>
              <InteractiveSatellite />
            </Suspense>
          </div>
          <div className="sentinel-copy">
            <span className="sentinel-kicker">TWO SENSORS · DIFFERENT SIGNALS</span>
            <h2>One planet.<br /><em>Two ways to see it.</em></h2>
            <div className="sentinel-sensor-list">
              <article>
                <span className="sentinel-number">01 / RADAR</span>
                <h3>Sentinel-1</h3>
                <p>C-band synthetic aperture radar observes the surface day or night, through clouds. Useful for mapping floods and tracking surface change.</p>
              </article>
              <article>
                <span className="sentinel-number">02 / OPTICAL</span>
                <h3>Sentinel-2</h3>
                <p>Thirteen multispectral bands reveal land, vegetation and water. Cloud cover can obscure the surface in optical imagery.</p>
              </article>
            </div>
            <p className="sentinel-model-note">The 3D model is GOES, not a Sentinel spacecraft. The Sentinel descriptions refer to imagery used in Earth observation.</p>
          </div>
        </div>
      </section>

      <section className="landing-capabilities" aria-labelledby="capabilities-title">
        <div className="capabilities-heading">
          <h2 id="capabilities-title">CLICK A VYORA CAPABILITY TO START EXPLORING</h2>
          <span>ILLUSTRATIVE THUMBNAILS</span>
        </div>
        <div className="capability-rail">
          {CAPABILITIES.map((capability) => <button
            className="capability-card"
            key={capability.title}
            onClick={onEnter}
            aria-label={`${capability.title}. ${capability.description} Open the Vyora workspace.`}
          >
            <img src={capability.image} alt={capability.alt} loading="lazy" decoding="async" />
            <span className="capability-card-copy"><strong>{capability.title}</strong><small>{capability.description}</small></span>
          </button>)}
        </div>
      </section>

      <section className={`landing-trust-section ${trustCardsVisible ? 'is-visible' : ''}`} aria-labelledby="trust-title" ref={trustSectionRef}>
        <div className="trust-section-heading">
          <div><span>BUILT FOR REVIEW, NOT OVERCLAIM</span><h2 id="trust-title">Clear signals.<br /><em>Honest limits.</em></h2></div>
          <p>Know how each result was produced, what the input represents, and what the numbers can—and cannot—tell you.</p>
        </div>
        <div className="trust-card-grid">
          {TRUST_CARDS.map((card) => <article className={`trust-card trust-card-${card.kind}`} key={card.kind}>
            <div className="trust-card-art">
              <img src={card.image} alt={card.alt} loading="lazy" decoding="async" />
              <span>SYNTHETIC · {card.scene}</span>
              <i aria-hidden="true" />
            </div>
            <div className="trust-card-copy">
              <span>{card.label}</span>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </div>
          </article>)}
        </div>
        <p className="trust-visual-note">SYNTHETIC DEMO SCENE PREVIEWS · NOT LIVE OR VERIFIED SATELLITE IMAGERY</p>
      </section>
      <SiteFooter runnerLabel={health ? health.mode.toUpperCase() : 'API CHECKING'} theme={theme} onToggleTheme={onToggleTheme} onEnter={onEnter} onOpenStatus={onOpenStatus} />
    </main>
  )
}
