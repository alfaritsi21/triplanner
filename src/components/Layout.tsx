import { Navigate, Outlet } from 'react-router'
import { useSession } from '../auth/AuthProvider'

/* Kerangka halaman yang butuh login: penjaga sesi. Tiap halaman punya header sendiri. */
export default function Layout() {
  const session = useSession()

  if (session === undefined) return <p className="p-4">Memuat…</p>
  if (session === null) return <Navigate to="/login" replace />

  return (
    <main className="mx-auto max-w-2xl px-4 pb-6">
      <Outlet />
    </main>
  )
}
