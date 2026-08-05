import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getLockoutState,
  verifySitePassword,
} from '../utils/siteAuth'
import './SiteGate.css'

function formatLockout(ms: number) {
  const totalSec = Math.ceil(ms / 1000)
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return `${min}:${sec.toString().padStart(2, '0')}`
}

export default function SiteGate() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [lockout, setLockout] = useState(getLockoutState())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLockout(getLockoutState())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const currentLockout = getLockoutState()
    if (currentLockout.locked) {
      setLockout(currentLockout)
      setError(`Try again in ${formatLockout(currentLockout.remainingMs)}`)
      return
    }

    setLoading(true)
    try {
      const ok = await verifySitePassword(password)
      if (ok) {
        setPassword('')
        navigate('/login', { replace: true })
        return
      }

      const nextLockout = getLockoutState()
      setLockout(nextLockout)
      setError(nextLockout.locked ? `Try again in ${formatLockout(nextLockout.remainingMs)}` : 'Wrong password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="site-gate-page">
      <form className="site-gate-box" onSubmit={onSubmit}>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={loading || lockout.locked}
          className="site-gate-box__input"
          placeholder="Password"
          aria-label="Password"
        />

        {error ? <p className="site-gate-box__error" role="alert">{error}</p> : null}

        {lockout.locked ? (
          <p className="site-gate-box__lockout">{formatLockout(lockout.remainingMs)}</p>
        ) : null}
      </form>
    </div>
  )
}
