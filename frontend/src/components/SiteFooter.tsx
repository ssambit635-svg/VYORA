import { Activity, Moon, Sun } from 'lucide-react'
import { TextGenerateEffect } from './TextGenerateEffect'
import { NASA_EYES_URL } from '../externalLinks'

type Page = 'overview' | 'analyse' | 'scenes' | 'method'
export type SiteTheme = 'dark' | 'light'

interface Props {
  runnerLabel: string
  workspace?: boolean
  statusPage?: boolean
  animateText?: boolean
  onNavigate?: (page: Page) => void
  theme: SiteTheme
  onToggleTheme: () => void
  onEnter?: () => void
  onOpenStatus?: () => void
  onBackHome?: () => void
}

const GOES_LOOP_URL = 'https://www.star.nesdis.noaa.gov/goes/fulldisk_band.php?sat=G19&band=GEOCOLOR&length=12'

export function SiteFooter({ workspace = false, statusPage = false, animateText = false, onNavigate, theme, onToggleTheme, onEnter, onOpenStatus, onBackHome }: Props) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const text = (value: string) => animateText ? <TextGenerateEffect>{value}</TextGenerateEffect> : value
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
            <img src="/assets/vyora-icon.png" alt="" />
            <span>{text('Vyora')}</span>
          </a>
          <p>{text(`© ${new Date().getFullYear()} Vyora. All rights reserved.`)}</p>
        </div>

        <nav className="simple-footer-column" aria-label="Pages">
          <h2>{text('Pages')}</h2>
          {workspace ? <>
            <button onClick={() => onNavigate?.('overview')}>{text('Overview')}</button>
            <button onClick={() => onNavigate?.('analyse')}>{text('Analyse a scene')}</button>
            <button onClick={() => onNavigate?.('scenes')}>{text('Demo scenes')}</button>
            <button onClick={() => onNavigate?.('method')}>{text('Method & limits')}</button>
          </> : statusPage ? <>
            <button onClick={onBackHome}>{text('Home')}</button>
            <button onClick={onEnter}>{text('Open workspace')}</button>
          </> : <>
            <a href="#earth-model">{text('Interactive Earth')}</a>
            <a href="#satellite-exhibit">{text('GOES spacecraft')}</a>
            <a href="#capabilities-title">{text('Capabilities')}</a>
            <button onClick={onEnter}>{text('Open workspace')}</button>
          </>}
        </nav>

        <nav className="simple-footer-column" aria-label="Connect">
          <h2>{text('Connect')}</h2>
          <a href="https://github.com/ssambit635-svg" target="_blank" rel="noreferrer">{text('GitHub')}</a>
          <a href="https://ssambit635-svg.github.io/portfolio.site/" target="_blank" rel="noreferrer">{text('Portfolio')}</a>
          <a href="mailto:ssambit635@gmail.com">{text('Email')}</a>
        </nav>

        <nav className="simple-footer-column" aria-label="Resources">
          <h2>{text('Resources')}</h2>
          <a href={NASA_EYES_URL} target="_blank" rel="noreferrer">{text('NASA Eyes')}</a>
          <a href={GOES_LOOP_URL} target="_blank" rel="noreferrer">{text('NOAA GOES image loop')}</a>
          {workspace
            ? <button onClick={() => onNavigate?.('method')}>{text('Method & limitations')}</button>
            : statusPage
              ? <a href="#status">{text('System status')}</a>
              : <a href="#trust-title">{text('Responsible use')}</a>}
          {!statusPage && <button onClick={onOpenStatus}>{text('System status')}</button>}
        </nav>

        <div className="simple-footer-column simple-footer-controls">
          <h2>{text('Workspace')}</h2>
          {!workspace && !statusPage && <button onClick={onEnter}>{text('Open workspace')}</button>}
          <button className="simple-footer-theme" type="button" onClick={onToggleTheme} aria-label={`Switch to ${nextTheme} mode`}>
            <ThemeIcon size={14} aria-hidden="true" /> {text(`Switch to ${nextTheme} mode`)}
          </button>
          <span className="simple-footer-runner"><Activity size={13} aria-hidden="true" /> {text(workspace ? 'Research workspace' : 'Research demo')}</span>
        </div>
      </div>
      <div className="simple-footer-watermark" aria-hidden="true">
        {Array.from('VYORA').map((letter, index) => <span key={`${letter}-${index}`}>{letter}</span>)}
      </div>
    </footer>
  )
}
