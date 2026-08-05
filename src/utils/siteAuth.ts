const SITE_SESSION_KEY = 'govgr_site_session'
const SITE_ATTEMPTS_KEY = 'govgr_site_attempts'
const SITE_LOCKOUT_KEY = 'govgr_site_lockout'

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000

// SHA-256 of site access password — never store plaintext in source
const PASSWORD_HASH =
  import.meta.env.VITE_SITE_ACCESS_HASH ??
  'cd6e07b6bd7e99c85fb2359acd60589e212d914b77f988c448d141508c29edc7'

type SessionPayload = {
  token: string
  proof: string
}

type AttemptState = {
  count: number
  firstAt: number
}

export type LockoutState = {
  locked: boolean
  remainingMs: number
}

function store() {
  return localStorage
}

async function sha256(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

function readAttempts(): AttemptState {
  try {
    const raw = store().getItem(SITE_ATTEMPTS_KEY)
    if (!raw) return { count: 0, firstAt: 0 }
    const parsed = JSON.parse(raw) as AttemptState
    if (typeof parsed.count !== 'number' || typeof parsed.firstAt !== 'number') {
      return { count: 0, firstAt: 0 }
    }
    return parsed
  } catch {
    return { count: 0, firstAt: 0 }
  }
}

function writeAttempts(state: AttemptState) {
  store().setItem(SITE_ATTEMPTS_KEY, JSON.stringify(state))
}

function clearAttempts() {
  store().removeItem(SITE_ATTEMPTS_KEY)
}

export function getLockoutState(): LockoutState {
  const raw = store().getItem(SITE_LOCKOUT_KEY)
  if (!raw) return { locked: false, remainingMs: 0 }

  const until = Number(raw)
  if (!Number.isFinite(until) || Date.now() >= until) {
    store().removeItem(SITE_LOCKOUT_KEY)
    clearAttempts()
    return { locked: false, remainingMs: 0 }
  }

  return { locked: true, remainingMs: until - Date.now() }
}

function applyLockout() {
  store().setItem(SITE_LOCKOUT_KEY, String(Date.now() + LOCKOUT_MS))
}

function recordFailedAttempt() {
  const lockout = getLockoutState()
  if (lockout.locked) return

  const now = Date.now()
  const prev = readAttempts()
  const withinWindow = prev.firstAt > 0 && now - prev.firstAt < LOCKOUT_MS
  const next: AttemptState = withinWindow
    ? { count: prev.count + 1, firstAt: prev.firstAt }
    : { count: 1, firstAt: now }

  writeAttempts(next)
  if (next.count >= MAX_ATTEMPTS) {
    applyLockout()
    clearAttempts()
  }
}

export function clearSiteAuth() {
  store().removeItem(SITE_SESSION_KEY)
}

export async function verifySitePassword(input: string): Promise<boolean> {
  const lockout = getLockoutState()
  if (lockout.locked) return false

  const trimmed = input.trim()
  if (!trimmed) {
    recordFailedAttempt()
    return false
  }

  const hash = await sha256(trimmed)
  if (!timingSafeEqual(hash, PASSWORD_HASH)) {
    recordFailedAttempt()
    return false
  }

  const token = crypto.randomUUID()
  const proof = await sha256(`${token}:${PASSWORD_HASH}:local`)

  const payload: SessionPayload = { token, proof }
  store().setItem(SITE_SESSION_KEY, JSON.stringify(payload))
  clearAttempts()
  store().removeItem(SITE_LOCKOUT_KEY)
  return true
}

export async function isSiteAuthenticated(): Promise<boolean> {
  const lockout = getLockoutState()
  if (lockout.locked) {
    clearSiteAuth()
    return false
  }

  const raw = store().getItem(SITE_SESSION_KEY)
  if (!raw) return false

  try {
    const payload = JSON.parse(raw) as SessionPayload
    if (typeof payload.token !== 'string' || typeof payload.proof !== 'string') {
      clearSiteAuth()
      return false
    }

    const expected = await sha256(`${payload.token}:${PASSWORD_HASH}:local`)
    if (!timingSafeEqual(expected, payload.proof)) {
      clearSiteAuth()
      return false
    }

    return true
  } catch {
    clearSiteAuth()
    return false
  }
}

export function getRemainingAttempts(): number {
  const lockout = getLockoutState()
  if (lockout.locked) return 0
  const attempts = readAttempts()
  return Math.max(0, MAX_ATTEMPTS - attempts.count)
}
