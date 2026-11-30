import { X } from 'lucide-react'
import { useState } from 'react'

const CONSENT_KEY = 'vyora-privacy-consent-v1'

type DocumentName = 'terms' | 'privacy'

export function PrivacyConsent() {
  const [accepted, setAccepted] = useState(() => localStorage.getItem(CONSENT_KEY) === 'accepted')
  const [agreed, setAgreed] = useState(false)
  const [document, setDocument] = useState<DocumentName | null>(null)

  function accept() {
    if (!agreed) return
    localStorage.setItem(CONSENT_KEY, 'accepted')
    setAccepted(true)
  }

  if (accepted) return null

  return (
    <>
      <aside className="privacy-consent" aria-label="Privacy and terms consent">
        <div className="privacy-consent-copy">
          <span className="privacy-consent-kicker">PRIVACY · TERMS</span>
          <h2>Before you continue</h2>
          <p>Vyora saves your theme, demo session, and consent choice in this browser. This research demo uses no advertising or tracking cookies.</p>
          <div className="privacy-consent-links">
            <button type="button" onClick={() => setDocument('terms')}>Terms summary</button>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => setDocument('privacy')}>Privacy summary</button>
          </div>
        </div>
        <div className="privacy-consent-action">
          <label className="privacy-consent-check">
            <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
            <span>I agree to the Terms and Privacy summary.</span>
          </label>
          <button className="privacy-consent-accept" type="button" onClick={accept} disabled={!agreed}>I agree</button>
        </div>
      </aside>

      {document && <div className="privacy-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDocument(null) }}>
        <section className="privacy-dialog" role="dialog" aria-modal="true" aria-labelledby="privacy-dialog-title">
          <button className="privacy-dialog-close" type="button" onClick={() => setDocument(null)} aria-label="Close summary"><X size={17} /></button>
          <span className="privacy-consent-kicker">VYORA · SHORT SUMMARY</span>
          <h2 id="privacy-dialog-title">{document === 'terms' ? 'Terms of use' : 'Privacy'}</h2>
          {document === 'terms' ? <ul>
            <li>Vyora is a research prototype. Outputs are estimates for exploration, not official alerts or professional advice.</li>
            <li>Use only imagery and files you have permission to process.</li>
            <li>The demo is provided as-is; review results against their source and limitations.</li>
          </ul> : <ul>
            <li>This build does not collect account details or passwords and has no connected identity provider.</li>
            <li>Your theme, local demo session, and consent choice are stored in this browser.</li>
            <li>No advertising or tracking cookies are used. External links have their own privacy practices.</li>
          </ul>}
          <button className="privacy-dialog-done" type="button" onClick={() => setDocument(null)}>Close</button>
        </section>
      </div>}
    </>
  )
}
