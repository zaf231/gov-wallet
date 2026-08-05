import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import SiteGate from './pages/SiteGate'
import LoginPage from './pages/LoginPage'
import MainPage from './pages/MainPage'
import IDPage from './pages/IDPage'
import EventTickets from './pages/EventTickets'
import VerifyID from './pages/VerifyID'
import SiteAuthGuard from './components/SiteAuthGuard'
import './App.css'

function AppRoutes() {
  const location = useLocation()
  const path = location.pathname

  const isGate = path === '/'
  const isLogin = path === '/login'
  const isMain = path === '/main'
  const isID = path === '/id' || path.startsWith('/id/')
  const isEvent = path === '/event'
  const isVerify = path === '/verify'

  return (
    <SiteAuthGuard>
      <div className="app-container">
        <div className="pages-wrapper">
          <div className={`page site-gate-container ${isGate ? 'active center' : 'inactive left'}`}>
            <SiteGate />
          </div>

          <div
            className={`page login-page ${isLogin ? 'active center' : isGate ? 'inactive right' : 'inactive left'}`}
          >
            <LoginPage />
          </div>

          <div
            className={`page main-page-container ${
              isMain ? 'active center' : isLogin || isGate ? 'inactive right' : 'inactive left'
            }`}
          >
            <MainPage />
          </div>

          <div className={`page id-page-container ${isID ? 'active center' : 'inactive right'}`}>
            <IDPage />
          </div>

          <div className={`page event-page-container ${isEvent ? 'active center' : 'inactive right'}`}>
            <EventTickets />
          </div>

          <div className={`page verify-page-container ${isVerify ? 'active center' : 'inactive right'}`}>
            <VerifyID />
          </div>
        </div>
      </div>
    </SiteAuthGuard>
  )
}

function routerBasename(): string | undefined {
  const raw = import.meta.env.BASE_URL
  if (!raw || raw === '/') return undefined
  return raw.endsWith('/') ? raw.slice(0, -1) : raw
}

export default function App() {
  return (
    <BrowserRouter basename={routerBasename()}>
      <Routes>
        <Route path="*" element={<AppRoutes />} />
      </Routes>
    </BrowserRouter>
  )
}

