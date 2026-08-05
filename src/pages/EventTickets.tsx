import { useRef, useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { IDProfile, getProfileByCode, saveProfile } from '../utils/storage'
import { compressImageFile } from '../utils/imageCompress'
import './LoginPage.css'

export default function EventTickets() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const prefillCode = params.get('code') ?? ''

  const [model, setModel] = useState<IDProfile>(() => ({
    code: prefillCode,
    idNumber: '',
    issueDate: '',
    surname: '',
    surnameEn: '',
    givenName: '',
    givenNameEn: '',
    fatherName: '',
    fatherNameEn: '',
    motherName: '',
    dateOfBirth: '',
    placeOfBirth: '',
    issuanceOffice: '',
    documentCode: generateDocumentCode(),
    photoUrl: '',
  }))

  useEffect(() => {
    if (prefillCode) {
      const existing = getProfileByCode(prefillCode)
      if (existing) setModel(existing)
    }
  }, [prefillCode])

  const set = (field: keyof IDProfile) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setModel((m) => ({ ...m, [field]: e.target.value }))
  }

  const onContinue = () => {
    if (!model.code) {
      alert('Πρέπει να ορίσετε έναν κωδικό για επαλήθευση.')
      return
    }
    // Normalize ID number to LL DD... with optional space
    const normalizedID = normalizeIDNumber(model.idNumber)
    if (!isValidIDNumber(normalizedID)) {
      alert('Άκυρος Αριθμός Ταυτότητας. Επιτρέπονται 2 γράμματα (Ελληνικά ή Λατινικά) και 6-8 ψηφία, π.χ. ΑΒ 123456 ή AB123456.')
      return
    }
    const toSave: IDProfile = { ...model, idNumber: normalizedID }
    try {
      saveProfile(toSave)
    } catch {
      alert('Η φωτογραφία είναι πολύ μεγάλη. Δοκιμάστε μικρότερη εικόνα από τη gallery.')
      return
    }
    alert('Αποθηκεύτηκε! Χρησιμοποιήστε τον κωδικό στην επαλήθευση ηλικίας.')
    navigate('/login')
  }

  return (
    <div className="login-page" style={{ paddingTop: 20 }}>
      <div className="login-page__container" style={{ maxWidth: 520, margin: '0 auto' }}>
        <h2 style={{ color: 'white', textAlign: 'center', marginBottom: 16 }}>Event Tickets — Προσθήκη/Επεξεργασία ID</h2>

        <div style={{ display: 'grid', gap: 12 }}>
          <Field label="Κωδικός (για επαλήθευση)" value={model.code} onChange={set('code')} inputMode="numeric" />
          <Field
            label="Αριθμός Ταυτότητας"
            value={model.idNumber}
            onChange={set('idNumber')}
            placeholder="ΑΒ 123456"
            autoCapitalize="characters"
          />
          <Field label="Ημ. Έκδοσης" value={model.issueDate} onChange={set('issueDate')} />
          <Field label="Επώνυμο" value={model.surname} onChange={set('surname')} />
          <Field label="Surname" value={model.surnameEn} onChange={set('surnameEn')} />
          <Field label="Όνομα" value={model.givenName} onChange={set('givenName')} />
          <Field label="Given Name" value={model.givenNameEn} onChange={set('givenNameEn')} />
          <Field label="Όνομα Πατέρα" value={model.fatherName} onChange={set('fatherName')} />
          <Field label="Father's Name" value={model.fatherNameEn} onChange={set('fatherNameEn')} />
          <Field label="Όνομα Μητέρας" value={model.motherName} onChange={set('motherName')} />
          <Field label="Ημ. Γέννησης" value={model.dateOfBirth} onChange={set('dateOfBirth')} />
          <Field label="Τόπος Γέννησης" value={model.placeOfBirth} onChange={set('placeOfBirth')} />
          <Field label="Αρχή Έκδοσης" value={model.issuanceOffice} onChange={set('issuanceOffice')} />
          <Field label="Κωδικός Εγγράφου (αυτόματο)" value={model.documentCode} onChange={set('documentCode')} readOnly />
          <PhotoPickerField
            photoUrl={model.photoUrl}
            onPhotoChange={(url) => setModel((m) => ({ ...m, photoUrl: url }))}
          />
        </div>

        <div style={{ height: 18 }} />
        <div style={{ display: 'grid', gap: 12 }}>
          <button className="login-btn login-btn--primary" onClick={onContinue}>Συνέχεια</button>
          <button className="login-btn login-btn--outline" onClick={() => navigate('/login')}>Ακύρωση</button>
        </div>
      </div>
    </div>
  )
}

function PhotoPickerField({
  photoUrl,
  onPhotoChange,
}: {
  photoUrl: string
  onPhotoChange: (url: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError('')
    setLoading(true)
    try {
      const dataUrl = await compressImageFile(file)
      onPhotoChange(dataUrl)
    } catch (err) {
      const code = err instanceof Error ? err.message : ''
      if (code === 'TOO_LARGE') {
        setError('Η εικόνα είναι πολύ μεγάλη. Δοκιμάστε άλλη φωτογραφία.')
      } else {
        setError('Δεν φορτώθηκε η εικόνα. Δοκιμάστε ξανά.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <span style={{ color: 'rgba(255,255,255,0.9)' }}>Φωτογραφία</span>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={onPick}
        style={{ display: 'none' }}
        aria-hidden
      />

      <button
        type="button"
        className="login-btn login-btn--outline"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        style={{ minHeight: 48 }}
      >
        {loading ? 'Επεξεργασία…' : 'Επιλογή από Gallery (iPhone)'}
      </button>

      {photoUrl ? (
        <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
          <img
            src={photoUrl}
            alt="Preview"
            style={{
              width: 140,
              height: 170,
              objectFit: 'cover',
              objectPosition: 'top',
              borderRadius: 8,
              border: '2px solid rgba(255,255,255,0.35)',
            }}
          />
          <button
            type="button"
            className="login-btn login-btn--outline"
            onClick={() => onPhotoChange('')}
            style={{ fontSize: 14, padding: '8px 12px' }}
          >
            Αφαίρεση φωτογραφίας
          </button>
        </div>
      ) : null}

      {error ? <p style={{ color: '#ffb4b4', fontSize: 12, margin: 0 }}>{error}</p> : null}

      <label style={{ display: 'grid', gap: 6 }}>
        <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>ή Photo URL (προαιρετικό)</span>
        <input
          value={photoUrl.startsWith('data:') ? '' : photoUrl}
          onChange={(e) => onPhotoChange(e.target.value)}
          placeholder="https://..."
          style={{
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.35)',
            padding: '12px 14px',
            background: 'rgba(255,255,255,0.08)',
            color: 'white',
            fontSize: 16,
          }}
        />
      </label>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  readOnly,
  inputMode,
  placeholder,
  autoCapitalize,
}: {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  readOnly?: boolean
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  placeholder?: string
  autoCapitalize?: string
}) {
  return (
    <label style={{ display: 'grid', gap: 6 }}>
      <span style={{ color: 'rgba(255,255,255,0.9)' }}>{label}</span>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder ?? label}
        readOnly={readOnly}
        inputMode={inputMode}
        autoCapitalize={autoCapitalize as any}
        style={{
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.4)',
          padding: '12px 14px',
          background: 'rgba(255,255,255,0.08)',
          color: 'white',
          fontSize: 16, // prevent iOS zoom
        }}
      />
    </label>
  )
}

function generateDocumentCode() {
  const hex = (len: number) => Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase()
  return `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-...`
}

function isValidIDNumber(value: string) {
  const trimmed = value.trim().toUpperCase()
  // 2 letters (Greek Α-Ω or Latin A-Z), optional space, 6-8 digits
  const re = /^[A-ZΑ-Ω]{2}\s?\d{6,8}$/
  return re.test(trimmed)
}

function normalizeIDNumber(value: string) {
  let v = value.trim().toUpperCase()
  // Remove extra spaces
  v = v.replace(/\s+/g, '')
  // Insert single space after first two letters
  if (v.length >= 3) {
    const letters = v.slice(0, 2)
    const digits = v.slice(2)
    v = `${letters} ${digits}`
  }
  return v
}
