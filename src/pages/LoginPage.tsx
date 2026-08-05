import { useNavigate } from 'react-router-dom'
import './LoginPage.css'

export default function LoginPage() {
  const navigate = useNavigate()

  return (
    <div className="login-page">
      {/* Background */}
      <div className="login-page__bg" />

      {/* Content Container */}
      <div className="login-page__container">
        {/* Demo Button */}
        <DemoButton />

        {/* Logo Section */}
        <LogoSection />

        {/* Action Buttons */}
        <ActionButtonsSection navigate={navigate} />

        {/* Footer */}
        <FooterSection />
      </div>
    </div>
  )
}

function DemoButton() {
  return (
    <div className="login-page__demo-row">
      <button className="login-page__demo-btn">Demo</button>
    </div>
  )
}

function LogoSection() {
  return (
    <div className="login-page__logo-area">
      <img 
        src="/icons/gov.gr.png" 
        alt="gov.gr wallet" 
        className="login-page__logo-image"
      />
    </div>
  )
}

function ActionButtonsSection({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="login-page__actions">
      {/* TaxisNet Login */}
      <button className="login-btn login-btn--primary" onClick={() => navigate('/verify')}>
        Σύνδεση με κωδικούς TaxisNet
      </button>

      {/* Document Check */}
      <button className="login-btn login-btn--outline" onClick={() => navigate('/verify')}>
        <QRIcon />
        Έλεγχος Εγγράφου
      </button>

      {/* Age Verification */}
      <button className="login-btn login-btn--outline" onClick={() => navigate('/verify')}>
        <AgeBadge />
        Επαλήθευση Ηλικίας
      </button>

      {/* Divider */}
      <Divider text="Non Greek Residents" />

      {/* Event Tickets */}
      <button className="login-btn login-btn--event" onClick={() => navigate('/event')}>
        Event Tickets
      </button>
    </div>
  )
}

function QRIcon() {
  return (
    <svg className="login-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="4" height="4" />
      <path d="M18 14v3h3" />
      <path d="M14 18h3v3" />
    </svg>
  )
}

function AgeBadge() {
  return (
    <span className="login-page__age-badge">
      <span className="login-page__star login-page__star--tl">✦</span>
      <span className="login-page__star login-page__star--tr">✦</span>
      <span className="login-page__star login-page__star--b">✦</span>
      18+
    </span>
  )
}

function Divider({ text }: { text: string }) {
  return (
    <div className="login-page__divider">
      <div className="login-page__divider-line" />
      <span className="login-page__divider-text">{text}</span>
      <div className="login-page__divider-line" />
    </div>
  )
}

function FooterSection() {
  return (
    <div className="login-page__footer">
      <img src="/icons/bottom.svg" alt="gov.gr" className="login-page__bottom-icon" />
    </div>
  )
}





