import { Activity, Moon, Sun } from 'lucide-react'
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

export function SiteFooter({ workspace = false, statusPage = false, onNavigate, theme, onToggleTheme, onEnter, onOpenStatus, onBackHome }: Props) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  return (
    <footer className="site-footer simple-site-footer">
      <div className="simple-footer-content">
        <div className="simple-footer-brand">
          <a
            className="simple-footer-logo"
            href={workspace ? '#overview' : '#home'}
            onClick={workspace ? (event) => { event.preventDefault(); onNavigate?.('overview') } : statusPage ? (event) => { event.preventDefault(); onBackHome?.() } : undefined}
            aria-label="Vyora home"
          >
            <span className="simple-footer-mark" aria-hidden="true">V</span>
            <span>Vyora</span>
          </a>
          <p>© {new Date().getFullYear()} Vyora. All rights reserved.</p>
        </div>

        <nav className="simple-footer-column" aria-label="Pages">
          <h2>Pages</h2>
          {workspace ? <>
            <button onClick={() => onNavigate?.('overview')}>Overview</button>
            <button onClick={() => onNavigate?.('analyse')}>Analyse a scene</button>
            <button onClick={() => onNavigate?.('scenes')}>Demo scenes</button>
            <button onClick={() => onNavigate?.('method')}>Method &amp; limits</button>
          </> : statusPage ? <>
            <button onClick={onBackHome}>Home</button>
            <button onClick={onEnter}>Open workspace</button>
          </> : <>
            <a href="#earth-model">Interactive Earth</a>
            <a href="#satellite-exhibit">GOES spacecraft</a>
            <a href="#capabilities-title">Capabilities</a>
            <button onClick={onEnter}>Open workspace</button>
          </>}
        </nav>

        <nav className="simple-footer-column" aria-label="Connect">
          <h2>Connect</h2>
          <a href="https://github.com/ssambit635-svg" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://ssambit635-svg.github.io/portfolio.site/" target="_blank" rel="noreferrer">Portfolio</a>
          <a href="mailto:ssambit635@gmail.com">Email</a>
        </nav>

        <nav className="simple-footer-column" aria-label="Resources">
          <h2>Resources</h2>
          <a href={NASA_EYES_URL} target="_blank" rel="noreferrer">NASA Eyes</a>
          <a href={GOES_LOOP_URL} target="_blank" rel="noreferrer">NOAA GOES image loop</a>
          {workspace
            ? <button onClick={() => onNavigate?.('method')}>Method &amp; limitations</button>
            : statusPage
              ? <a href="#status">System status</a>
              : <a href="#trust-title">Responsible use</a>}
          {!statusPage && <button onClick={onOpenStatus}>System status</button>}
        </nav>

        <div className="simple-footer-column simple-footer-controls">
          <h2>Workspace</h2>
          {!workspace && !statusPage && <button onClick={onEnter}>Open workspace</button>}
          <button className="simple-footer-theme" type="button" onClick={onToggleTheme} aria-label={`Switch to ${nextTheme} mode`}>
            <ThemeIcon size={14} aria-hidden="true" /> Switch to {nextTheme} mode
          </button>
          <span className="simple-footer-runner"><Activity size={13} aria-hidden="true" /> {workspace ? 'Research workspace' : 'Research demo'}</span>
        </div>
      </div>
      <div className="simple-footer-watermark" aria-hidden="true">VYORA</div>
    </footer>
  )
}
