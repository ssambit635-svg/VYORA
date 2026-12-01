import { ArrowRight, ChevronDown, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { TextGenerateEffect } from './TextGenerateEffect'

type Page = 'overview' | 'analyse' | 'scenes' | 'method'

interface Props {
  signedIn: boolean
  access?: boolean
  animateText?: boolean
  activePage?: Page
  onNavigate?: (page: Page) => void
  onEnter?: () => void
  onBack?: () => void
  onSignOut?: () => void
  onOpenStatus?: () => void
}

const navigation: { id: Page; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'analyse', label: 'Analyse' },
  { id: 'scenes', label: 'Scenes' },
  { id: 'method', label: 'Method & limits' },
]

export function AppHeader({ signedIn, access = false, animateText = false, activePage, onNavigate, onEnter, onBack, onSignOut, onOpenStatus }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [exploreOpen, setExploreOpen] = useState(false)
  const text = (value: string) => animateText ? <TextGenerateEffect>{value}</TextGenerateEffect> : value

  if (signedIn) {
    return <>
      <header className="app-header workspace-app-header">
        <div className="app-header-inner workspace-header-inner">
          <button className="workspace-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close workspace sidebar' : 'Open workspace sidebar'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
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
      <aside className={`workspace-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Workspace navigation">
        <nav>
          {navigation.map(({ id, label }) => <button
            key={id}
            className={`workspace-sidebar-link ${activePage === id ? 'is-active' : ''}`}
            onClick={() => { onNavigate?.(id); setMenuOpen(false) }}
            aria-current={activePage === id ? 'page' : undefined}
          >{text(label)}</button>)}
          <button className="workspace-sidebar-link" onClick={() => { onOpenStatus?.(); setMenuOpen(false) }}>{text('System status')}</button>
        </nav>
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
