import { ArrowRight, Check, Github, Globe2, ShieldCheck, Sparkles } from 'lucide-react'
import { useState } from 'react'

interface Props {
  onContinue: () => void
  onBack: () => void
}

export function DemoAccessPage({ onContinue, onBack }: Props) {
  const [providerNotice, setProviderNotice] = useState('')

  function explainProvider(provider: string) {
    setProviderNotice(`${provider} sign-in is not connected in this build. You can still enter the local demo workspace.`)
  }

  return (
    <main className="access-page access-page-v2">
      <div className="access-orbit-art" aria-hidden="true">
        <img src="/assets/vyora-earth-pointcloud.png" alt="" />
        <span />
      </div>

      <section className="access-intro" aria-label="About Vyora">
        <a className="access-brand" href="#home" onClick={(event) => { event.preventDefault(); onBack() }} aria-label="Back to Vyora home">
          <img src="/assets/vyora-icon.png" alt="" />
          <span>VYORA</span>
        </a>
        <span className="access-eyebrow"><i /> EARTH OBSERVATION WORKSPACE</span>
        <h1>Read the signal.<br /><em>Keep the evidence.</em></h1>
        <p>Enter a careful, local-first workspace for exploring SAR imagery, inspecting estimates, and keeping the source in view.</p>
        <div className="access-value-list">
          <span><Check size={14} /> Source stays visible</span>
          <span><Check size={14} /> Research demo, not an alert system</span>
          <span><Check size={14} /> No password collected in this build</span>
        </div>
        <div className="access-edition"><Sparkles size={13} /> VYORA · LOCAL RESEARCH DEMO</div>
      </section>

      <section className="access-card access-card-v2" aria-labelledby="access-title">
        <div className="access-card-heading">
          <span>WORKSPACE ACCESS</span>
          <div className="access-shield"><ShieldCheck size={17} /></div>
        </div>
        <h2 id="access-title">Welcome to Vyora.</h2>
        <p className="access-card-description">Choose a sign-in provider, or continue with the local demo.</p>

        <div className="access-provider-list">
          <button className="access-provider" type="button" onClick={() => explainProvider('Google')}>
            <span className="provider-google" aria-hidden="true">G</span>
            <span>Continue with Google</span>
            <small>Not connected</small>
          </button>
          <button className="access-provider" type="button" onClick={() => explainProvider('GitHub')}>
            <Github size={18} aria-hidden="true" />
            <span>Continue with GitHub</span>
            <small>Not connected</small>
          </button>
        </div>

        {providerNotice && <p className="access-provider-notice" role="status">{providerNotice}</p>}

        <div className="access-divider"><span>OR</span></div>
        <button className="button-primary access-submit access-demo-submit" type="button" onClick={onContinue}>
          Enter as a demo analyst <ArrowRight size={16} />
        </button>
        <div className="access-demo-note"><Globe2 size={15} /><span>This opens a browser-local demo session. No account, password, or external identity is used.</span></div>
        <p className="access-terms-note">By continuing, you confirm you have reviewed the short Terms and Privacy summary in the consent notice.</p>
        <button className="access-back-link" type="button" onClick={onBack}>Back to the public site</button>
      </section>
    </main>
  )
}
