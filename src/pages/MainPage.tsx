import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loadAllProfiles, IDProfile, DEFAULT_PROFILE_CODE } from '../utils/storage'
import './MainPage.css'

function MainPage() {
  const navigate = useNavigate()
  const [userProfile, setUserProfile] = useState<IDProfile | null>(null)

  useEffect(() => {
    const profiles = loadAllProfiles()
    const profile =
      profiles.find((p) => p.code === DEFAULT_PROFILE_CODE) || profiles[0] || null
    setUserProfile(profile)
  }, [])

  const handleIDCardClick = () => {
    if (userProfile) {
      navigate('/verify')
    } else {
      alert('No ID found. Create an ID first through Event Tickets.')
      navigate('/event')
    }
  }

  return (
    <div className="main-page">
      {/* Header */}
      <header className="main-header">
        <button className="menu-button">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 12H21M3 6H21M3 18H21" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
        
        <div className="header-center">
          <span className="header-logo">gov.gr</span>
          <span className="demo-badge">Demo</span>
          <div className="maigov-section">
            <div className="robot-icon"></div>
            <span className="maigov-text">mAigov</span>
          </div>
        </div>

        <button className="mail-button">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M22 6L12 13L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </header>

      {/* Main Content */}
      <div className="main-content-area">
        {/* Identity Cards Carousel */}
        <div className="identity-section">
          <div className="identity-carousel">
            <div className="identity-card active" onClick={handleIDCardClick} style={{ cursor: 'pointer' }}>
              <div className="card-background-pattern"></div>
              <h3 className="card-title">Δελτίο Ταυτότητας</h3>
              <p className="card-field">
                {userProfile ? 
                  `Ημ. Έκδοσης: ${userProfile.issueDate || '-/-/-'}` : 
                  'Ημ. Έκδοσης: -/-/-'
                }
              </p>
              {userProfile && userProfile.givenName && (
                <p className="card-field" style={{ fontSize: '0.85em', opacity: 0.8 }}>
                  {userProfile.givenName} {userProfile.surname}
                </p>
              )}
            </div>
            <div className="add-card">
              <div className="add-circle">
                <span className="plus-icon">+</span>
              </div>
            </div>
            <div className="identity-card license-card">
              <div className="card-background-pattern"></div>
              <h3 className="card-title">Άδεια</h3>
              <p className="card-field">Ισχύο</p>
            </div>
          </div>
          <div className="carousel-dots">
            <span className="dot active"></span>
            <span className="dot"></span>
          </div>
        </div>

        {/* Personal Number Input */}
        <div className="personal-number-section">
          <div className="input-field">
            <input type="text" placeholder="Προσωπικός Αριθμός" />
            <button className="eye-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="#00AEEF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="3" stroke="#00AEEF" strokeWidth="2"/>
              </svg>
            </button>
          </div>
        </div>

        {/* My Wallet Section */}
        <section className="content-section">
          <div className="section-header">
            <h2 className="section-title">My wallet</h2>
            <a href="#" className="view-all-link">Προβολή &gt;</a>
          </div>
          <div className="wallet-grid">
            <div className="ticket-card">
              <div className="ticket-icon-area">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="6" width="16" height="12" rx="2" stroke="white" strokeWidth="2" fill="none"/>
                  <path d="M8 10H16M8 14H12" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <span className="ticket-text">Εισιτήρια</span>
            </div>
            <div className="placeholder-card"></div>
            <div className="placeholder-card"></div>
            <div className="placeholder-card"></div>
          </div>
        </section>

        {/* My Inbox Section */}
        <section className="content-section">
          <div className="section-header">
            <h2 className="section-title">Η θυρίδα μου</h2>
            <a href="#" className="view-all-link">Προβολή &gt;</a>
          </div>
          <div className="inbox-list">
            <div className="inbox-card">
              <h3 className="inbox-title">Ψηφιακή Βεβαίωση Εγγράφου</h3>
              <p className="inbox-date">05/03/2025, 10:49</p>
            </div>
            <div className="inbox-card placeholder"></div>
            <div className="inbox-card placeholder"></div>
          </div>
        </section>

        {/* Current Services Section */}
        <section className="content-section">
          <div className="section-header">
            <h2 className="section-title">Επίκαιρες υπηρεσίες</h2>
            <a href="#" className="view-all-link">Όλες οι υπη</a>
          </div>
          <div className="services-list">
            <div className="service-card">
              <h3 className="service-title">1. Έκδοση Προσωπικού Αριθμού</h3>
            </div>
            <div className="service-card placeholder"></div>
            <div className="service-card placeholder"></div>
          </div>
        </section>
      </div>

      {/* Floating Action Button */}
      <button className="fab">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  )
}

export default MainPage






