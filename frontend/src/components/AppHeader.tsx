import { Activity, ArrowRight, BookOpen, ChevronDown, Images, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, RotateCcw, ScanLine, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { TextGenerateEffect } from './TextGenerateEffect'

type Page = 'overview' | 'analyse' | 'scenes' | 'method'

interface Props {
  signedIn: boolean
  access?: boolean
  animateText?: boolean
  activePage?: Page
  onNavigate?: (page: Page) => void
  sidebarCollapsed?: boolean
  onToggleSidebar?: () => void
  onEarthControl?: (action: 'zoom-in' | 'zoom-out' | 'reset') => void
  onEnter?: () => void
  onBack?: () => void
  onSignOut?: () => void
  onOpenStatus?: () => void
}

const navigation = [
  { id: 'overview' as const, label: 'Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'analyse' as const, label: 'Analyse', icon: <ScanLine size={17} /> },
  { id: 'scenes' as const, label: 'Scenes', icon: <Images size={17} /> },
  { id: 'method' as const, label: 'Method & limits', icon: <BookOpen size={17} /> },
]

export function AppHeader({ signedIn, access = false, animateText = false, activePage, sidebarCollapsed = false, onToggleSidebar, onEarthControl, onNavigate, onEnter, onBack, onSignOut, onOpenStatus }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [exploreOpen, setExploreOpen] = useState(false)
  const [compactViewport, setCompactViewport] = useState(() => window.matchMedia('(max-width: 820px)').matches)
  const text = (value: string) => animateText ? <TextGenerateEffect>{value}</TextGenerateEffect> : value

  useEffect(() => {
    const media = window.matchMedia('(max-width: 820px)')
    const syncViewport = () => setCompactViewport(media.matches)
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    media.addEventListener('change', syncViewport)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      media.removeEventListener('change', syncViewport)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  if (signedIn) {
    return <>
      <header className="app-header workspace-app-header">
        <div className="app-header-inner workspace-header-inner">
          <button className="workspace-menu-button" type="button" onClick={() => compactViewport ? setMenuOpen(!menuOpen) : onToggleSidebar?.()} aria-label={compactViewport ? (menuOpen ? 'Close workspace sidebar' : 'Open workspace sidebar') : (sidebarCollapsed ? 'Expand workspace sidebar' : 'Collapse workspace sidebar')} aria-expanded={compactViewport ? menuOpen : !sidebarCollapsed} title={compactViewport ? (menuOpen ? 'Close navigation' : 'Open navigation') : (sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation')}>
            {compactViewport ? (menuOpen ? <X size={19} /> : <Menu size={19} />) : (sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />)}
          </button>
          <a className="wordmark workspace-wordmark" href="#overview" onClick={(event) => { event.preventDefault(); onNavigate?.('overview'); setMenuOpen(false) }} aria-label="Vyora overview">
            <img className="nav-logo-mark" src="/assets/vyora-icon.png" alt="" />
            <span>Vyora</span>
          </a>
          <div className="header-actions workspace-header-actions">
            <div className="profile-control">
              <span className="profile-avatar" aria-hidden="true">DA</span>
              <span className="profile-label"><strong>Demo analyst</strong><small>Local session</small></span>
              <button className="signout-button" onClick={onSignOut} aria-label="Exit demo workspace"><LogOut size={15} /><span>Exit</span></button>
            </div>
          </div>
        </div>
      </header>
      <button className={`workspace-sidebar-backdrop ${menuOpen ? 'is-visible' : ''}`} type="button" aria-label="Close workspace sidebar" onClick={() => setMenuOpen(false)} />
      <aside className={`workspace-sidebar ${menuOpen ? 'is-open' : ''} ${sidebarCollapsed ? 'is-collapsed' : ''}`} aria-label="Workspace navigation">
        <nav>
          {navigation.map(({ id, label, icon }) => <button
            key={id}
            className={`workspace-sidebar-link ${activePage === id ? 'is-active' : ''}`}
            onClick={() => { onNavigate?.(id); setMenuOpen(false) }}
            aria-label={label}
            aria-current={activePage === id ? 'page' : undefined}
            title={sidebarCollapsed ? label : undefined}
          >{icon}<span>{text(label)}</span></button>)}
          <button className="workspace-sidebar-link" onClick={() => { onOpenStatus?.(); setMenuOpen(false) }} aria-label="System status" title={sidebarCollapsed ? 'System status' : undefined}><Activity size={17} /><span>{text('System status')}</span></button>
        </nav>
        <div className="workspace-earth-controls" aria-label="Earth view controls">
          <h2>Earth view</h2>
          <div>
            <button type="button" onClick={() => { onEarthControl?.('zoom-in'); setMenuOpen(false) }} aria-label="Zoom in Earth view" title="Zoom in Earth view"><ZoomIn size={17} /><span>Zoom in</span></button>
            <button type="button" onClick={() => { onEarthControl?.('zoom-out'); setMenuOpen(false) }} aria-label="Zoom out Earth view" title="Zoom out Earth view"><ZoomOut size={17} /><span>Zoom out</span></button>
            <button type="button" onClick={() => { onEarthControl?.('reset'); setMenuOpen(false) }} aria-label="Reset Earth view" title="Reset Earth view"><RotateCcw size={16} /><span>Reset view</span></button>
          </div>
        </div>
      </aside>
    </>
  }

  return (
    <header className={`app-header ${!access ? 'landing-header' : ''}`}>
      <div className="app-header-inner">
        <a className="wordmark" href="#home" aria-label="Vyora home">
          <img className="nav-logo-mark" src="/assets/vyora-icon.png" alt="" />
        </a>
        {access ? (
          <nav className="nav-pill access-nav" aria-label="Site navigation">
            <button className="nav-pill-item" onClick={onBack}>{text('Back to Vyora')}</button>
          </nav>
        ) : <>
          <nav className={`public-nav nav-pill ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
            <div className="nav-explore">
              <button className={`nav-pill-item nav-pill-active ${exploreOpen ? 'is-open' : ''}`} type="button" onClick={() => setExploreOpen(!exploreOpen)} aria-expanded={exploreOpen}>
                {text('Explore')} <ChevronDown size={13} aria-hidden="true" />
              </button>
              {exploreOpen && <div className="nav-dropdown">
                <a href="#earth-model" onClick={() => { setExploreOpen(false); setMenuOpen(false) }}>{text('Interactive Earth')}</a>
                <a href="#satellite-exhibit" onClick={() => { setExploreOpen(false); setMenuOpen(false) }}>{text('GOES spacecraft model')}</a>
                <a href="#capabilities-title" onClick={() => { setExploreOpen(false); setMenuOpen(false) }}>{text('Workspace capabilities')}</a>
              </div>}
            </div>
            <a className="nav-pill-item" href="#trust-title" onClick={() => setMenuOpen(false)}>{text('Trust & limits')}</a>
            <button className="nav-pill-item" type="button" onClick={() => { onOpenStatus?.(); setMenuOpen(false) }}>{text('Status')}</button>
            <button className="nav-pill-item nav-pill-cta" type="button" onClick={onEnter}>{text('Workspace')} <ArrowRight size={13} aria-hidden="true" /></button>
          </nav>
          <button className="mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </>}
      </div>
    </header>
  )
}
