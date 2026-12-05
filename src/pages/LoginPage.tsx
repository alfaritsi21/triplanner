import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { useSession } from '../auth/AuthProvider'
import Logo from '../components/Logo'
import { supabase } from '../lib/supabase'

/* Login Email OTP: langkah 1 kirim kode, langkah 2 verifikasi kode */
export default function LoginPage() {
  const session = useSession()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (session) return <Navigate to="/" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = sent
      ? await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' })
      : // shouldCreateUser false: hanya akun yang sudah ada (dari mawallet) yang bisa masuk
        await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false } })
    setBusy(false)

    if (error) {
      const prefix = sent ? 'Kode tidak bisa diverifikasi' : 'Gagal mengirim kode'
      setError(`${prefix}: ${error.message}`)
    } else {
      setSent(true)
    }
  }

  return (
    <main className="mx-auto max-w-sm px-page py-6">
      <div className="mb-6 flex items-center gap-3">
        <Logo />
        <h1 className="text-2xl font-extrabold">Triplanner</h1>
      </div>
      <form onSubmit={submit} className="card space-y-4" data-testid="login-form">
        <label className="block">
          <span className="field-label">Email</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            required
            disabled={sent}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-testid="login-email"
          />
        </label>

        {sent && (
          <label className="block">
            <span className="field-label">Kode OTP dari email</span>
            {/* Panjang kode tidak dipatok: mengikuti setting project Supabase */}
            <input
              className="input tracking-widest"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              data-testid="login-code"
            />
          </label>
        )}

        {error && (
          <p role="alert" className="text-sm text-danger" data-testid="login-error">
            {error}
          </p>
        )}

        <button className="btn" disabled={busy} data-testid="login-submit">
          {busy ? 'Memproses…' : sent ? 'Masuk' : 'Kirim kode'}
        </button>

        {sent && (
          <button
            type="button"
            className="w-full py-2 text-sm font-bold text-muted"
            onClick={() => {
              setSent(false)
              setCode('')
              setError('')
            }}
          >
            Ganti email / kirim ulang
          </button>
        )}
      </form>
    </main>
  )
}
