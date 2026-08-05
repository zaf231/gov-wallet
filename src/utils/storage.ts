import defaultsData from '../data/default_ids.json'

export type IDProfile = {
  code: string
  idNumber: string
  issueDate: string
  surname: string
  surnameEn: string
  givenName: string
  givenNameEn: string
  fatherName: string
  fatherNameEn: string
  motherName: string
  dateOfBirth: string
  placeOfBirth: string
  issuanceOffice: string
  documentCode: string
  photoUrl: string
}

const KEY = 'govra_ids'
const STORAGE_VERSION_KEY = 'govra_ids_version'
const STORAGE_VERSION = '7'

export const VERIFIED_CODE_KEY = 'govra_verified_code'
export const DEFAULT_PROFILE_CODE = '2310'

/** Built-in profiles — each has a fixed local photo path */
export const BUILTIN_PROFILE_CODES = ['2310', '17101976', '218072', '20060713'] as const

export const PROFILE_PHOTO_FALLBACK: Record<string, string> = {
  '2310': '/icons/profiles/lydia.jpg',
  '17101976': '/icons/profiles/basilis.png',
  '218072': '/icons/profiles/elpida.png',
  '20060713': '/icons/profiles/anastasis.png',
}

export function setVerifiedCode(code: string) {
  sessionStorage.setItem(VERIFIED_CODE_KEY, code)
}

export function getVerifiedCode(): string | null {
  return sessionStorage.getItem(VERIFIED_CODE_KEY)
}

export function clearVerifiedCode() {
  sessionStorage.removeItem(VERIFIED_CODE_KEY)
}

/** Resolve photo URL for display — never reuse another person's image */
export function resolveProfilePhotoUrl(profile: IDProfile): string {
  const url = profile.photoUrl?.trim()
  if (url?.startsWith('data:image/')) return url
  if (url?.startsWith('/icons/profiles/')) return url
  if (url?.startsWith('/')) return url

  const fallback = PROFILE_PHOTO_FALLBACK[profile.code]
  if (fallback) return fallback

  return url || '/icons/photo.jpg'
}

function isBuiltinCode(code: string): boolean {
  return (BUILTIN_PROFILE_CODES as readonly string[]).includes(code)
}

function isUserUploadedPhoto(photoUrl: string | undefined): boolean {
  return Boolean(photoUrl?.startsWith('data:image/'))
}

/** Built-in profiles always use latest defaults; only custom gallery photos are kept from storage */
function mergeProfile(defaultProfile: IDProfile, stored?: IDProfile): IDProfile {
  if (!stored) return { ...defaultProfile }

  if (isBuiltinCode(defaultProfile.code)) {
    const merged: IDProfile = { ...defaultProfile }
    if (isUserUploadedPhoto(stored.photoUrl)) {
      merged.photoUrl = stored.photoUrl
    }
    return merged
  }

  return {
    ...defaultProfile,
    ...stored,
    code: defaultProfile.code,
  }
}

function migrateStorageIfNeeded() {
  if (localStorage.getItem(STORAGE_VERSION_KEY) === STORAGE_VERSION) return

  const defaults = safeLoadDefaults()
  const stored = safeLoadStorage()
  const defaultByCode = new Map(defaults.map((p) => [p.code, p]))

  const cleaned = stored
    .map((p) => {
      const def = defaultByCode.get(p.code)
      if (!def) return p
      return mergeProfile(def, p)
    })
    .filter((p) => p.code)

  try {
    localStorage.setItem(KEY, JSON.stringify(cleaned))
    localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION)
  } catch {
    /* ignore */
  }
}

export function loadAllProfiles(): IDProfile[] {
  migrateStorageIfNeeded()

  const defaults: IDProfile[] = safeLoadDefaults()
  const stored: IDProfile[] = safeLoadStorage()
  const defaultByCode = new Map(defaults.map((p) => [p.code, p]))
  const byCode = new Map<string, IDProfile>()

  for (const def of defaults) {
    byCode.set(def.code, { ...def })
  }

  for (const s of stored) {
    if (!s.code) continue
    const def = defaultByCode.get(s.code)
    if (def) {
      byCode.set(s.code, mergeProfile(def, s))
    } else if (s.givenName && s.surname) {
      byCode.set(s.code, { ...s })
    }
  }

  return Array.from(byCode.values())
}

export function saveProfile(p: IDProfile) {
  if (!p.code?.trim()) return

  const stored = safeLoadStorage()
  const idx = stored.findIndex((x) => x.code === p.code)
  const toSave = { ...p, code: p.code.trim() }

  if (idx >= 0) {
    stored[idx] = toSave
  } else {
    stored.push(toSave)
  }

  try {
    localStorage.setItem(KEY, JSON.stringify(stored))
    localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION)
  } catch (e) {
    if (
      e instanceof DOMException &&
      (e.name === 'QuotaExceededError' || e.code === 22)
    ) {
      throw new Error('STORAGE_FULL')
    }
    throw e
  }
}

export function getProfileByCode(code: string): IDProfile | undefined {
  const normalized = decodeURIComponent(code).trim()
  return loadAllProfiles().find((x) => x.code === normalized)
}

export function deleteProfile(code: string) {
  const stored = safeLoadStorage()
  const filtered = stored.filter((x) => x.code !== code)
  localStorage.setItem(KEY, JSON.stringify(filtered))
}

export function clearProfiles() {
  localStorage.removeItem(KEY)
  localStorage.removeItem(STORAGE_VERSION_KEY)
}

export function clearStoredProfiles() {
  clearProfiles()
}

export function getStoredProfiles(): IDProfile[] {
  return safeLoadStorage()
}

export function replaceAllProfiles(list: IDProfile[]) {
  localStorage.setItem(KEY, JSON.stringify(list))
  localStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION)
}

function safeLoadStorage(): IDProfile[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? (arr as IDProfile[]) : []
  } catch {
    return []
  }
}

function safeLoadDefaults(): IDProfile[] {
  try {
    const defaults: IDProfile[] = (defaultsData as unknown as IDProfile[]) || []
    return Array.isArray(defaults) ? defaults : []
  } catch {
    return []
  }
}
