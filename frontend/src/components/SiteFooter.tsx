import { Activity, ArrowUpRight, BookOpen, Globe2, Layers3, Moon, Radar, Sun } from 'lucide-react'
import { BlackHoleCanvas } from './BlackHoleCanvas'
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
const WORDMARK = 'VYORA'

export function SiteFooter({ runnerLabel, workspace = false, statusPage = false, onNavigate, theme, onToggleTheme, onEnter, onOpenStatus, onBackHome }: Props) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  return (
    <footer className={`site-footer blackhole-footer ${workspace ? 'workspace-site-footer' : ''}`}>
      <div className="blackhole-footer-wrap">
        <section className="blackhole-scene" aria-label="Gravitational lensing visualization">
          <BlackHoleCanvas />
          <div className="blackhole-scene-vignette" aria-hidden="true" />
          <button className="blackhole-theme-toggle" type="button" onClick={onToggleTheme} aria-label={`Switch to ${nextTheme} mode`} title={`Switch to ${nextTheme} mode`}>
            <ThemeIcon size={16} aria-hidden="true" />
          </button>
        </section>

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
        </div>

        <div className="blackhole-wordmark" role="img" aria-label="Vyora">
          {Array.from(WORDMARK).map((letter, index) => <span key={`${letter}-${index}`} style={{ '--letter-index': index, '--gravity-x': `${(2 - index) * 9}px` } as React.CSSProperties} aria-hidden="true">{letter}</span>)}
        </div>
      </div>
    </footer>
  )
}
