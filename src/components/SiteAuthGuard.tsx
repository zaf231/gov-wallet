import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isSiteAuthenticated } from '../utils/siteAuth'

export default function SiteAuthGuard({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)

  const isGate = location.pathname === '/'

  useEffect(() => {
    let active = true

    void (async () => {
      const authed = await isSiteAuthenticated()

      if (!active) return

      if (isGate) {
        if (authed) {
          navigate('/login', { replace: true })
        } else {
          setReady(true)
        }
        return
      }

      if (!authed) {
        navigate('/', { replace: true })
        return
      }

      setReady(true)
    })()

    return () => {
      active = false
    }
  }, [isGate, location.pathname, navigate])

  if (!ready) {
    return <div className="site-auth-loading" />
  }

  return <>{children}</>
}
