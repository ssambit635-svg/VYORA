import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-600.css'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { Health } from '../types'
import { TextGenerateEffect } from './TextGenerateEffect'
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
          <div className="hero-scene-label" aria-live="off"><span><TextGenerateEffect key={`scene-index-${heroScene}`}>{`SCENE 0${heroScene + 1} / 04`}</TextGenerateEffect></span><strong><TextGenerateEffect key={`scene-name-${heroScene}`}>{HERO_SCENES[heroScene]}</TextGenerateEffect></strong></div>
          <div className="hero-visual-disclaimer"><TextGenerateEffect>CINEMATIC CONCEPT SEQUENCE · NOT LIVE DATA</TextGenerateEffect></div>
          <div className="journey-gridlines" aria-hidden="true" />
          <div className="journey-copy reveal-lines">
            <span className="hero-overline"><i /> <TextGenerateEffect>EARTH OBSERVATION · MADE REVIEWABLE</TextGenerateEffect></span>
            <h1><span><TextGenerateEffect>Read the signal.</TextGenerateEffect></span><span><TextGenerateEffect>Keep the</TextGenerateEffect></span><span className="hero-accent"><TextGenerateEffect>evidence.</TextGenerateEffect></span></h1>
            <p><TextGenerateEffect>Satellite image interpretation with the source, model estimate and human review kept in the same frame.</TextGenerateEffect></p>
            <div className="journey-actions">
              <button className="button-primary" onClick={onEnter}><TextGenerateEffect>Explore the workspace</TextGenerateEffect> <ArrowRight size={16} /></button>
              <a className="journey-method-link" href="#earth-model"><TextGenerateEffect>Explore Earth</TextGenerateEffect> <ArrowDown size={14} /></a>
            </div>
            <div className="journey-footnote"><span>01 / 03</span><i /> <TextGenerateEffect>LOCAL-FIRST IMAGE REVIEW</TextGenerateEffect></div>
          </div>
          <div className="journey-scroll-indicator"><span><TextGenerateEffect>SCROLL TO EXPLORE</TextGenerateEffect></span><i /></div>
          <div className="journey-vignette" aria-hidden="true" />
        </div>
      </section>

      <section className="landing-earth-section" id="earth-model" ref={earthStageRef} aria-label="Interactive Earth model">
        <div className="earth-section-sky" aria-hidden="true"><div className="earth-starfield" /><ShootingStar /></div>
        <div className="earth-section-content">
          <div className="earth-section-visual">
            {earthReady ? <Suspense fallback={<div className="earth-section-placeholder"><TextGenerateEffect>Loading interactive Earth…</TextGenerateEffect></div>}><InteractiveEarth scrollStageRef={earthStageRef} showSatellites={false} /></Suspense> : <div className="earth-section-placeholder"><TextGenerateEffect>3D Earth loads as you reach this section.</TextGenerateEffect></div>}
          </div>
          <div className="earth-section-copy"><h2><span><TextGenerateEffect>A closer look at</TextGenerateEffect></span><em><TextGenerateEffect>the whole Earth.</TextGenerateEffect></em></h2><p><TextGenerateEffect>Rotate the globe to explore the Earth in vivid detail.</TextGenerateEffect></p></div>
        </div>
      </section>

      <section className="satellite-exhibit" id="satellite-exhibit" aria-label="Satellite imagery and sensor types">
        <div className="satellite-exhibit-layout">
          <div className="satellite-exhibit-stage" aria-label="Interactive GOES spacecraft model">
            <Suspense fallback={<div className="satellite-exhibit-loading"><TextGenerateEffect>Loading GOES spacecraft model…</TextGenerateEffect></div>}>
              <InteractiveSatellite />
            </Suspense>
          </div>
          <div className="sentinel-copy">
            <span className="sentinel-kicker"><TextGenerateEffect>TWO SENSORS · DIFFERENT SIGNALS</TextGenerateEffect></span>
            <h2><TextGenerateEffect>One planet.</TextGenerateEffect><br /><em><TextGenerateEffect>Two ways to see it.</TextGenerateEffect></em></h2>
            <div className="sentinel-sensor-list">
              <article>
                <span className="sentinel-number"><TextGenerateEffect>01 / RADAR</TextGenerateEffect></span>
                <h3><TextGenerateEffect>Sentinel-1</TextGenerateEffect></h3>
                <p><TextGenerateEffect>C-band synthetic aperture radar observes the surface day or night, through clouds. Useful for mapping floods and tracking surface change.</TextGenerateEffect></p>
              </article>
              <article>
                <span className="sentinel-number"><TextGenerateEffect>02 / OPTICAL</TextGenerateEffect></span>
                <h3><TextGenerateEffect>Sentinel-2</TextGenerateEffect></h3>
                <p><TextGenerateEffect>Thirteen multispectral bands reveal land, vegetation and water. Cloud cover can obscure the surface in optical imagery.</TextGenerateEffect></p>
              </article>
            </div>
            <p className="sentinel-model-note"><TextGenerateEffect>The 3D model is GOES, not a Sentinel spacecraft. The Sentinel descriptions refer to imagery used in Earth observation.</TextGenerateEffect></p>
          </div>
        </div>
      </section>

      <section className="landing-capabilities" aria-labelledby="capabilities-title">
        <div className="capabilities-heading">
          <h2 id="capabilities-title"><TextGenerateEffect>CLICK A VYORA CAPABILITY TO START EXPLORING</TextGenerateEffect></h2>
          <span><TextGenerateEffect>ILLUSTRATIVE THUMBNAILS</TextGenerateEffect></span>
        </div>
        <div className="capability-rail">
          {CAPABILITIES.map((capability) => <button
            className="capability-card"
            key={capability.title}
            onClick={onEnter}
            aria-label={`${capability.title}. ${capability.description} Open the Vyora workspace.`}
          >
            <img src={capability.image} alt={capability.alt} loading="lazy" decoding="async" />
            <span className="capability-card-copy"><strong><TextGenerateEffect>{capability.title}</TextGenerateEffect></strong><small><TextGenerateEffect>{capability.description}</TextGenerateEffect></small></span>
          </button>)}
        </div>
      </section>

      <section className={`landing-trust-section ${trustCardsVisible ? 'is-visible' : ''}`} aria-labelledby="trust-title" ref={trustSectionRef}>
        <div className="trust-section-heading">
          <div><span><TextGenerateEffect>BUILT FOR REVIEW, NOT OVERCLAIM</TextGenerateEffect></span><h2 id="trust-title"><TextGenerateEffect>Clear signals.</TextGenerateEffect><br /><em><TextGenerateEffect>Honest limits.</TextGenerateEffect></em></h2></div>
          <p><TextGenerateEffect>Know how each result was produced, what the input represents, and what the numbers can—and cannot—tell you.</TextGenerateEffect></p>
        </div>
        <div className="trust-card-grid">
          {TRUST_CARDS.map((card) => <article className={`trust-card trust-card-${card.kind}`} key={card.kind}>
            <div className="trust-card-art">
              <img src={card.image} alt={card.alt} loading="lazy" decoding="async" />
              <span><TextGenerateEffect>{`SYNTHETIC · ${card.scene}`}</TextGenerateEffect></span>
              <i aria-hidden="true" />
            </div>
            <div className="trust-card-copy">
              <span><TextGenerateEffect>{card.label}</TextGenerateEffect></span>
              <h3><TextGenerateEffect>{card.title}</TextGenerateEffect></h3>
              <p><TextGenerateEffect>{card.description}</TextGenerateEffect></p>
            </div>
          </article>)}
        </div>
        <p className="trust-visual-note"><TextGenerateEffect>SYNTHETIC DEMO SCENE PREVIEWS · NOT LIVE OR VERIFIED SATELLITE IMAGERY</TextGenerateEffect></p>
      </section>
      <SiteFooter animateText runnerLabel={health ? health.mode.toUpperCase() : 'API CHECKING'} theme={theme} onToggleTheme={onToggleTheme} onEnter={onEnter} onOpenStatus={onOpenStatus} />
    </main>
  )
}
