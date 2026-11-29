import { Activity, ArrowUp, ArrowUpRight, BookOpen, Globe2, Layers3, Moon, Radar, Sun } from 'lucide-react'
import { useRef, useState } from 'react'
import { NASA_EYES_URL } from '../externalLinks'

type Page = 'overview' | 'analyse' | 'scenes' | 'method'
export type SiteTheme = 'dark' | 'light'

interface Props {
  runnerLabel: string
  workspace?: boolean
  statusPage?: boolean
  onNavigate?: (page: Page) => void
  theme: SiteTheme
  onToggleTheme: () => void
  onEnter?: () => void
  onOpenStatus?: () => void
  onBackHome?: () => void
}

const GOES_LOOP_URL = 'https://www.star.nesdis.noaa.gov/goes/fulldisk_band.php?sat=G19&band=GEOCOLOR&length=12'

export function SiteFooter({ runnerLabel, workspace = false, statusPage = false, onNavigate, theme, onToggleTheme, onEnter, onOpenStatus, onBackHome }: Props) {
  const dragStartY = useRef<number | null>(null)
  const suppressClick = useRef(false)
  const [pullDistance, setPullDistance] = useState(0)
  const [isPulling, setIsPulling] = useState(false)
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  function beginPull(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 && event.pointerType !== 'touch') return
    dragStartY.current = event.clientY
    setIsPulling(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function movePull(event: React.PointerEvent<HTMLButtonElement>) {
    if (dragStartY.current === null) return
    setPullDistance(Math.max(0, Math.min(34, event.clientY - dragStartY.current)))
  }

  function finishPull(event: React.PointerEvent<HTMLButtonElement>) {
    if (dragStartY.current === null) return
    const pulled = event.clientY - dragStartY.current >= 12
    dragStartY.current = null
    setIsPulling(false)
    setPullDistance(0)
    if (pulled) {
      suppressClick.current = true
      onToggleTheme()
    }
  }

  function cancelPull() {
    dragStartY.current = null
    setIsPulling(false)
    setPullDistance(0)
  }

  function handlePullClick() {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    onToggleTheme()
  }

  return (
    <footer className={`site-footer ${workspace ? 'workspace-site-footer' : ''}`}>
      <div className="site-footer-layout">
        <aside className={`footer-lamp-column ${theme === 'light' ? 'lamp-is-on' : ''}`} aria-label="Appearance switch">
          <div className="footer-lamp-caption"><span>VYORA / LIGHT CONTROL</span><i aria-hidden="true" /></div>
          <div className="footer-lamp-stage" style={{ '--thread-pull': `${pullDistance}px` } as React.CSSProperties}>
            <svg className="footer-pendant" viewBox="0 0 240 150" role="img" aria-label="A hanging metal pendant lamp">
              <defs>
                <linearGradient id="lamp-metal" x1="0" x2="0.15" y1="0" y2="1">
                  <stop offset="0" stopColor="#55575b" />
                  <stop offset=".34" stopColor="#25272b" />
                  <stop offset=".72" stopColor="#111316" />
                  <stop offset="1" stopColor="#85878a" />
                </linearGradient>
                <radialGradient id="lamp-glow" cx="50%" cy="0%" r="100%">
                  <stop offset="0" stopColor="#fff4cb" stopOpacity=".85" />
                  <stop offset="1" stopColor="#fff4cb" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse className="footer-lamp-ceiling" cx="120" cy="13" rx="24" ry="7" />
              <path className="footer-lamp-stem" d="M120 16v20" />
              <path className="footer-lamp-shade" d="M24 45Q30 14 120 13q90 1 96 32l-15 39q-6 15-81 18-75-3-81-18L24 45Z" />
              <ellipse className="footer-lamp-rim" cx="120" cy="84" rx="81" ry="17" />
              <ellipse className="footer-lamp-inner" cx="120" cy="82" rx="68" ry="12" />
              <path className="footer-lamp-bulb-glow" d="M55 88q65 61 130 0-65-16-130 0Z" />
              <path className="footer-lamp-bulb" d="M116 77h8l4 11-8 7-8-7 4-11Z" />
            </svg>
            <button
              className={`footer-lamp-pull ${isPulling ? 'is-pulling' : ''}`}
              type="button"
              aria-label={`Pull the lamp chain to switch to ${nextTheme} mode`}
              aria-pressed={theme === 'light'}
              title={`Pull to switch to ${nextTheme} mode`}
              onPointerDown={beginPull}
              onPointerMove={movePull}
              onPointerUp={finishPull}
              onPointerCancel={cancelPull}
              onClick={handlePullClick}
            >
              <span className="footer-lamp-chain" aria-hidden="true" />
              <span className="footer-lamp-drop" aria-hidden="true"><i /></span>
            </button>
            <div className="footer-lamp-floor-glow" aria-hidden="true" />
          </div>
          <div className="footer-lamp-readout"><span>ROOM LIGHT</span><strong><ThemeIcon size={13} /> {theme === 'dark' ? 'OFF' : 'ON'}</strong></div>
          <p className="footer-lamp-hint">PULL THE CHAIN TO SWITCH THE PAGE THEME</p>
        </aside>

        <div className="footer-board">
          <div className="footer-board-top">
            <section className="footer-brand-card" aria-label="About Vyora">
              <a className="footer-brand" href={workspace ? '#overview' : '#home'} onClick={workspace ? (event) => { event.preventDefault(); onNavigate?.('overview') } : statusPage ? (event) => { event.preventDefault(); onBackHome?.() } : undefined} aria-label="Vyora home">
                <img src="/assets/vyora-brand.png" alt="Vyora" />
              </a>
              <p>Confidence-aware SAR interpretation, with the source visible and the limits clear.</p>
              <div className="footer-brand-tags"><span>LOCAL-FIRST REVIEW</span><span>RESEARCH PROTOTYPE</span></div>
            </section>
            <section className="footer-status-card" aria-label="Current application status">
              <div className="footer-status-head"><span>SESSION STATUS</span><i aria-hidden="true" /></div>
              <strong>LOCAL RESEARCH DEMO</strong>
              <p><span>RUNNER</span><b>{runnerLabel}</b></p>
              <small>NO LIVE TELEMETRY · NOT AN OFFICIAL ALERT</small>
            </section>
          </div>

          <div className="footer-link-board">
            <section className="footer-link-group">
              <h2>{workspace ? 'WORKSPACE' : statusPage ? 'SITE' : 'EXPLORE'}</h2>
              {workspace ? <>
                <button className="footer-link-tile" onClick={() => onNavigate?.('overview')}><Layers3 size={15} /> Overview</button>
                <button className="footer-link-tile" onClick={() => onNavigate?.('analyse')}><Radar size={15} /> Analyse a scene</button>
                <button className="footer-link-tile" onClick={() => onNavigate?.('scenes')}><BookOpen size={15} /> Demo scenes</button>
                <button className="footer-link-tile" onClick={() => onNavigate?.('method')}><BookOpen size={15} /> Method & limits</button>
              </> : statusPage ? <>
                <button className="footer-link-tile" onClick={onBackHome}><ArrowUpRight size={15} /> Back to Vyora</button>
                <button className="footer-link-tile" onClick={onEnter}><Layers3 size={15} /> Open workspace</button>
              </> : <>
                <a className="footer-link-tile" href="#earth-model"><Globe2 size={15} /> Interactive Earth</a>
                <a className="footer-link-tile" href="#satellite-exhibit"><Radar size={15} /> GOES spacecraft</a>
                <a className="footer-link-tile" href="#capabilities-title"><Layers3 size={15} /> Capabilities</a>
                <button className="footer-link-tile" onClick={onEnter}><ArrowUpRight size={15} /> Enter workspace</button>
              </>}
            </section>

            <section className="footer-link-group">
              <h2>LEARN</h2>
              <a className="footer-link-tile" href={NASA_EYES_URL} target="_blank" rel="noreferrer"><Globe2 size={15} /> NASA Eyes satellite tracker <ArrowUpRight size={13} /></a>
              <a className="footer-link-tile" href={GOES_LOOP_URL} target="_blank" rel="noreferrer"><Radar size={15} /> NOAA GOES image loop <ArrowUpRight size={13} /></a>
              {workspace
                ? <button className="footer-link-tile" onClick={() => onNavigate?.('method')}><BookOpen size={15} /> Method & limitations</button>
                : !statusPage && <a className="footer-link-tile" href="#trust-title"><BookOpen size={15} /> Responsible-use notes</a>}
              {!statusPage && <button className="footer-link-tile" onClick={onOpenStatus}><Activity size={15} /> System status</button>}
              <span className="footer-external-note">External references open outside Vyora.</span>
            </section>

            <section className="footer-link-group footer-contact-group">
              <h2>CONTACT</h2>
              <a className="footer-contact-placeholder" href="mailto:ssambit635@gmail.com"><span>EMAIL</span><strong>ssambit635@gmail.com</strong></a>
              <a className="footer-contact-placeholder" href="https://github.com/ssambit635-svg" target="_blank" rel="noreferrer"><span>GITHUB</span><strong>@ssambit635-svg</strong></a>
              <a className="footer-contact-placeholder" href="https://ssambit635-svg.github.io/portfolio.site/" target="_blank" rel="noreferrer"><span>PORTFOLIO</span><strong>Personal site <ArrowUpRight size={11} /></strong></a>
            </section>
          </div>

          <div className="site-footer-bottom">
            <span>VYORA · LOCAL RESEARCH DEMO</span>
            <span>Runner: {runnerLabel}</span>
            <span>NOT GROUND TRUTH · NOT AN OFFICIAL MAP</span>
            <a className="footer-back-top" href={workspace ? '#overview' : '#home'} onClick={workspace ? (event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) } : statusPage ? (event) => { event.preventDefault(); onBackHome?.() } : undefined} aria-label={statusPage ? 'Back to Vyora home' : 'Back to top'}><ArrowUp size={14} /> TOP</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
