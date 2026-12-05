import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet } from 'react-router'
import { useSession } from '../auth/AuthProvider'
import { supabase } from '../lib/supabase'

/* Kerangka halaman yang butuh login: penjaga sesi + header */
export default function Layout() {
  const session = useSession()
  const [error, setError] = useState('')

  if (session === undefined) return <p className="p-4">Memuat…</p>
  if (session === null) return <Navigate to="/login" replace />

  // scope 'local': hanya keluar di app ini, sesi mawallet di perangkat lain tetap hidup
  async function logout() {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    setError(error ? `Gagal keluar: ${error.message}` : '')
  }

  return (
    <div className="mx-auto max-w-2xl">
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-2">
        <Link to="/" className="mr-auto py-2 text-lg font-bold">
          Triplanner
        </Link>
        <NavLink to="/wishlist" data-testid="nav-wishlist" className="px-2 py-2 text-sm text-slate-600 aria-[current=page]:font-bold aria-[current=page]:text-emerald-700">
          Wishlist
        </NavLink>
        <button onClick={logout} data-testid="logout-button" className="px-2 py-2 text-sm text-slate-600">
          Keluar
        </button>
      </header>
      <main className="p-4">
        {error && (
          <p role="alert" className="mb-3 text-sm text-red-700" data-testid="logout-error">
            {error}
          </p>
        )}
        <Outlet />
      </main>
    </div>
  )
}
