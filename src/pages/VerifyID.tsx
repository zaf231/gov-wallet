import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { IDProfile, loadAllProfiles, setVerifiedCode, clearVerifiedCode } from '../utils/storage'
import './LoginPage.css'

export default function VerifyID() {
  const navigate = useNavigate()
  const location = useLocation()
  const [profiles, setProfiles] = useState<IDProfile[]>([])
  const [selected, setSelected] = useState<IDProfile | null>(null)
  const [codeInput, setCodeInput] = useState('')

  useEffect(() => {
    const isVerify = location.pathname === '/verify'
    if (isVerify) {
      const list = loadAllProfiles()
      setProfiles(list)
      clearVerifiedCode()
      setSelected(null)
      setCodeInput('')
    }
  }, [location.pathname])

  const onGo = () => {
    const entered = codeInput.trim()

    if (!selected) {
      alert('Επιλέξτε ένα ID.')
      return
    }

    if (entered !== selected.code) {
      alert('Λάθος κωδικός. Δοκιμάστε ξανά.')
      setCodeInput('')
      return
    }

    setVerifiedCode(selected.code)

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
    navigate(`/id/${encodeURIComponent(selected.code)}`)
  }

  return (
    <div className="login-page" style={{ paddingTop: 20 }}>
      <div className="login-page__container" style={{ maxWidth: 520, margin: '0 auto' }}>
        <h2 style={{ color: 'white', textAlign: 'center', marginBottom: 8 }}>Επαλήθευση Ηλικίας — Επιλογή ID</h2>
        <p style={{ color: 'rgba(255,255,255,0.75)', textAlign: 'center', fontSize: 13, marginBottom: 16 }}>
          Επιλέξτε το όνομά σας και εισάγετε τον προσωπικό σας κωδικό
        </p>
        {profiles.length === 0 ? (
          <p style={{ color: 'white' }}>Δεν υπάρχουν ID. Δημιουργήστε ένα από τα Event Tickets.</p>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {profiles.map((p) => (
              <button
                key={p.code}
                type="button"
                className={`login-btn ${selected?.code === p.code ? 'login-btn--primary' : 'login-btn--outline'}`}
                onClick={() => {
                  setSelected(p)
                  setCodeInput('')
                }}
              >
                {p.givenName} {p.surname}
              </button>
            ))}
          </div>
        )}

        <div style={{ height: 12 }} />
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={{ color: 'rgba(255,255,255,0.9)' }}>Προσωπικός κωδικός</span>
          <input
            type="password"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="••••••••"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={!selected}
            style={{
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.4)',
              padding: '10px 12px',
              background: 'rgba(255,255,255,0.08)',
              color: 'white',
              fontSize: 16,
            }}
            inputMode="text"
          />
        </label>

        <div style={{ height: 18 }} />
        <div style={{ display: 'grid', gap: 12 }}>
          <button
            className="login-btn login-btn--primary"
            onClick={onGo}
            disabled={!selected || !codeInput.trim()}
          >
            Συνέχεια
          </button>
          <button className="login-btn login-btn--outline" onClick={() => navigate('/login')}>
            Πίσω
          </button>
        </div>
      </div>
    </div>
  )
}
