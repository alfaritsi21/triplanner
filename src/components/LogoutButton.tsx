import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Icon from './Icon'

export default function LogoutButton() {
  const [error, setError] = useState('')

  // scope 'local': hanya keluar di app ini, sesi mawallet di perangkat lain tetap hidup
  async function logout() {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    setError(error ? `Gagal keluar: ${error.message}` : '')
  }

  return (
    <>
      <button type="button" onClick={logout} className="icon-btn text-muted-strong" aria-label="Keluar" data-testid="logout-button">
        <Icon name="logout" />
      </button>
      {error && (
        <p role="alert" className="card fixed inset-x-page top-4 z-10 text-sm text-danger" data-testid="logout-error">
          {error}
        </p>
      )}
    </>
  )
}
