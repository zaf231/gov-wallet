import { useEffect, useMemo, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './IDPage.css'
import {
  getProfileByCode,
  getVerifiedCode,
  IDProfile,
  resolveProfilePhotoUrl,
  PROFILE_PHOTO_FALLBACK,
} from '../utils/storage'

// Display strictly the selected profile; no hardcoded default fallbacks

export default function IDPage() {
  const navigate = useNavigate()
  const rootRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  const profile: IDProfile | null = useMemo(() => {
    const m = location.pathname.match(/^\/id\/(.+)$/)
    const raw = m?.[1] ?? null
    if (!raw) return null
    const code = decodeURIComponent(raw)
    const p = getProfileByCode(code)
    return p ?? null
  }, [location.pathname])

  // Require password (code) before viewing ID
  useEffect(() => {
    const m = location.pathname.match(/^\/id\/(.+)$/)
    const raw = m?.[1]
    if (!raw) return
    const code = decodeURIComponent(raw)
    if (getVerifiedCode() !== code) {
      navigate('/verify', { replace: true })
    }
  }, [location.pathname, navigate])

  // Disable back navigation ONLY when ID page is active
  useEffect(() => {
    const isIDPath = location.pathname === '/id' || location.pathname.startsWith('/id/')

    const onPopState = () => {
      if (isIDPath) {
        // Stay on current ID route
        navigate(location.pathname, { replace: true })
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isIDPath) return
      const target = e.target as HTMLElement
      const isEditable =
        target && (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          (target as HTMLElement).isContentEditable
        )
      // Allow Backspace inside editable fields; block only global back gestures
      if (!isEditable && ((e.altKey && e.key === 'ArrowLeft') || e.key === 'Backspace')) {
        e.preventDefault()
      }
    }

    window.addEventListener('popstate', onPopState)
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [location.pathname, navigate])

  // Block horizontal swipe gestures on phones while on ID page
  useEffect(() => {
    const el = rootRef.current || document.body
    let startX = 0
    let startY = 0

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]
      startX = t.clientX
      startY = t.clientY
    }

    const onTouchMove = (e: TouchEvent) => {
      // Detect predominantly horizontal movement and block it
      const t = e.touches[0]
      const dx = Math.abs(t.clientX - startX)
      const dy = Math.abs(t.clientY - startY)
      if (dx > dy && dx > 6) {
        e.preventDefault()
        e.stopPropagation()
      }
    }

    // Use non-passive listeners to allow preventDefault
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })

    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
    }
  }, [])

  return (
    <div className="id-page" ref={rootRef}>
      {/* Fixed Background */}
      <div className="id-page__background" aria-hidden="true" />

      {/* Sticky Header Navigation */}
      <header className="id-page__header">
        <button className="id-page__nav-btn" aria-label="back" style={{ pointerEvents: 'none', opacity: 1 }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 18L9 12L15 6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="id-page__title">Δελτίο Ταυτότητας</h1>
        <button className="id-page__nav-btn" aria-label="menu" style={{ pointerEvents: 'none' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="5" r="2" fill="white" />
            <circle cx="12" cy="12" r="2" fill="white" />
            <circle cx="12" cy="19" r="2" fill="white" />
          </svg>
        </button>
      </header>

      {/* Scrollable Content */}
      <div className="id-page__content scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        <div className="id-page__content-inner">
          {/* If no profile found, show a simple message */}
          {!profile ? (
            <div style={{ color: 'white', padding: '20px 12px' }}>
              Το προφίλ δεν βρέθηκε. Επιστρέψτε και δοκιμάστε ξανά.
            </div>
          ) : (
            <>
              {/* Hero Section: ID Info + Photo */}
              <HeroSection profile={profile} />

              {/* Action Buttons Grid */}
              <ActionButtons />

              {/* Personal Information Fields */}
              <PersonalInfoFields profile={profile} />

              {/* Document Code */}
              <DocumentCode
                code={profile.documentCode || ''}
                onCopyBack={async (code) => {
                  try {
                    await navigator.clipboard.writeText(code)
                  } catch {}
                  navigate('/login')
                }}
              />

              {/* Disclaimer */}
              <Disclaimer />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function HeroSection({ profile }: { profile: IDProfile }) {
  const imageUrl = resolveProfilePhotoUrl(profile)
  const fallbackUrl = PROFILE_PHOTO_FALLBACK[profile.code] ?? '/icons/photo.jpg'

  return (
    <div className="id-page__hero">
      <div className="id-page__id-info">
        <p className="id-page__label">Αριθμός Ταυτότητας:</p>
        <p className="id-page__id-number">{profile.idNumber || ''}</p>
        <p className="id-page__label">Ημ. Έκδοσης:</p>
        <p className="id-page__date">{profile.issueDate || ''}</p>
      </div>
      <div className="id-page__photo-wrapper">
        <img
          key={`${profile.code}-${imageUrl}`}
          src={imageUrl}
          alt="ID Photo"
          className="id-page__photo"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            if (target.dataset.fallbackApplied === '1') return
            target.dataset.fallbackApplied = '1'
            target.src = fallbackUrl
          }}
        />
      </div>
    </div>
  )
}

function ActionButtons() {
  return (
    <div className="id-page__actions">
      {/* Apple Wallet */}
      <button className="id-action-btn id-action-btn--wallet" disabled style={{ pointerEvents: 'none' }}>
        <img
          src="/icons/Apple_Wallet_Icon.svg.png"
          alt="Apple Wallet"
          width={44}
          height={34}
          className="id-action-btn__wallet-icon"
        />
        <div className="id-action-btn__text-group">
          <span className="id-action-btn__sublabel">Προσθήκη στο</span>
          <span className="id-action-btn__title">Apple Wallet</span>
        </div>
      </button>

      {/* Αντίγραφο */}
      <button className="id-action-btn id-action-btn--light" disabled style={{ pointerEvents: 'none' }}>
        <PDFIcon />
        <span className="id-action-btn__single-text">Αντίγραφο</span>
      </button>

      {/* QR κωδικού */}
      <button className="id-action-btn id-action-btn--white" disabled style={{ pointerEvents: 'none' }}>
        <img
          src="/icons/qr_under_apple_wallet_.svg"
          alt="QR Code"
          className="id-action-btn__qr-icon-new"
          width={48}
          height={48}
        />
        <div className="id-action-btn__text-group">
          <span className="id-action-btn__sublabel-dark">Προβολή</span>
          <span className="id-action-btn__title-dark">QR κωδικού</span>
        </div>
      </button>

      {/* Quick Scan */}
      <button className="id-action-btn id-action-btn--light" disabled style={{ pointerEvents: 'none' }}>
        <img
          src="/icons/quick_scan_qr_.svg"
          alt="Quick Scan"
          className="id-action-btn__scan-icon-new"
          width={48}
          height={48}
        />
        <span className="id-action-btn__single-text">Quick Scan</span>
      </button>
    </div>
  )
}

function PDFIcon() {
  return (
    <svg 
      className="id-action-btn__pdf-icon" 
      viewBox="0 0 32 40" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M20 1H4C2.34 1 1 2.34 1 4v32c0 1.66 1.34 3 3 3h24c1.66 0 3-1.34 3-3V12L20 1z"
        stroke="#000000"          // ← changed to black
        strokeWidth="2"
        fill="none"
      />
      <path 
        d="M20 1v11h11" 
        stroke="#000000"          // ← changed to black
        strokeWidth="2" 
        fill="none" 
      />
      <rect 
        x="5" 
        y="22" 
        width="22" 
        height="10" 
        rx="2" 
        fill="#000000"            // ← changed to black
      />
      <text 
        x="16" 
        y="30" 
        fill="white" 
        fontSize="7" 
        fontWeight="bold" 
        textAnchor="middle"
      >
        PDF
      </text>
    </svg>
  )
}


function PersonalInfoFields({ profile }: { profile: IDProfile }) {
  const fields = [
    { label: 'ΕΠΩΝΥΜΟ', value: profile.surname || '' },
    { label: 'SURNAME', value: profile.surnameEn || '' },
    { label: 'ΟΝΟΜΑ', value: profile.givenName || '' },
    { label: 'GIVEN NAME', value: profile.givenNameEn || '' },
    { label: 'ΟΝΟΜΑ ΠΑΤΕΡΑ', value: profile.fatherName || '' },
    { label: "FATHER'S NAME", value: profile.fatherNameEn || '' },
    { label: 'ΟΝΟΜΑ ΜΗΤΕΡΑΣ (MOTHER\'S NAME)', value: profile.motherName || '' },
    { label: 'ΗΜ. ΓΕΝΝΗΣΗΣ (DATE OF BIRTH)', value: profile.dateOfBirth || '' },
    { label: 'ΤΟΠΟΣ ΓΕΝΝΗΣΗΣ (PLACE OF BIRTH)', value: profile.placeOfBirth || '' },
    { label: 'ΑΡΧΗ ΕΚΔΟΣΗΣ (ISSUANCE OFFICE)', value: profile.issuanceOffice || '' },
  ]

  return (
    <div className="id-page__fields">
      {fields.map((field) => (
        <div key={field.label} className="id-page__field">
          <p className="id-page__field-label">{field.label}</p>
          <p className="id-page__field-value">{field.value}</p>
        </div>
      ))}
    </div>
  )
}

function DocumentCode({ code, onCopyBack }: { code: string; onCopyBack: (code: string) => void }) {
  return (
    <div className="id-page__doc-code">
      <p>Κωδικός Εγγράφου: {code}</p>
      <button className="id-page__copy-btn" aria-label="copy" onClick={() => onCopyBack(code)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="9" y="9" width="13" height="13" rx="2" stroke="white" strokeWidth="2" />
          <path
            d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5"
            stroke="white"
            strokeWidth="2"
          />
        </svg>
      </button>
    </div>
  )
}

function Disclaimer() {
  return (
    <div className="id-page__disclaimer">
      <p>Δεν αποτελεί διεθνές ταξιδιωτικό έγγραφο</p>
      <p>Not an international travel document</p>
    </div>
  )
}
