import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import QuickExpense from '../components/QuickExpense'
import { formatDate, formatRupiah } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Trip } from '../lib/types'
import { toDateKey } from '../utils/date'

/* Daftar trip, terbaru di atas */
export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>()
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('trip_trips')
      .select('*')
      .order('start_date', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(`Gagal memuat daftar trip: ${error.message}`)
        else setTrips(data as Trip[])
      })
  }, [])

  const today = toDateKey()
  const running = trips?.find((t) => t.start_date <= today && today <= t.end_date)

  return (
    <div className={`space-y-4 ${running ? 'pb-24' : ''}`}>
      <Link to="/trips/new" className="btn block text-center" data-testid="trip-new">
        + Trip baru
      </Link>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {!trips && !error && <p>Memuat…</p>}
      {trips?.length === 0 && <p className="text-slate-600">Belum ada trip.</p>}

      <ul className="space-y-3" data-testid="trip-list">
        {trips?.map((t) => (
          <li key={t.id}>
            <Link to={`/trips/${t.id}`} className="card block" data-testid="trip-item">
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-slate-600">
                {t.destination && `${t.destination} · `}
                {formatDate(t.start_date)} – {formatDate(t.end_date)}
              </p>
              <p className="mt-1 text-sm">Budget {formatRupiah(t.budget_total)}</p>
            </Link>
          </li>
        ))}
      </ul>

      {running && <QuickExpense trip={running} />}
    </div>
  )
}
