import { useState, type FormEvent } from 'react'
import { formatDate } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Trip, WishlistItem } from '../lib/types'
import { toDateKey, tripDays } from '../utils/date'
import { defaultDay, defaultTrip, toPlanItem } from '../utils/wishlist'
import Sheet from './Sheet'

/* Salin satu wishlist ke rencana trip, dengan tautan wishlist_id. Baris wishlist-nya sendiri tidak berubah. */
export default function MoveToPlan({
  wish,
  trips,
  onClose,
  onMoved,
}: {
  wish: WishlistItem
  trips: Trip[] // minimal satu
  onClose: () => void
  onMoved: (trip: Trip, day: string) => void
}) {
  const today = toDateKey()
  const [trip, setTrip] = useState(() => defaultTrip(trips, today)!)
  const [day, setDay] = useState(() => defaultDay(trip, today))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase
      .from('trip_plan_items')
      .insert({ ...toPlanItem(wish, day), trip_id: trip.id })
      .select('id')
      .single()
    if (error) {
      setBusy(false)
      return setError(`Gagal memindahkan: ${error.message}`)
    }
    onMoved(trip, day)
  }

  return (
    <Sheet title="Pindahkan ke rencana" onClose={onClose}>
      <form onSubmit={save} className="space-y-4" data-testid="move-form">
        <p className="font-medium break-words">{wish.name}</p>
        <label className="block">
          <span className="field-label">Trip</span>
          <select
            className="input"
            value={trip.id}
            onChange={(e) => {
              const next = trips.find((t) => t.id === e.target.value)!
              setTrip(next)
              setDay(defaultDay(next, today))
            }}
            data-testid="move-trip"
          >
            {trips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({formatDate(t.start_date)})
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="field-label">Tanggal</span>
          <select className="input" value={day} onChange={(e) => setDay(e.target.value)} data-testid="move-day">
            {tripDays(trip.start_date, trip.end_date).map((d, i) => (
              <option key={d} value={d}>
                Hari {i + 1} · {formatDate(d)}
              </option>
            ))}
          </select>
        </label>
        <div className="sheet-footer space-y-2">
          {error && (
            <p role="alert" className="text-sm text-danger" data-testid="move-error">
              {error}
            </p>
          )}
          <button className="btn" disabled={busy} data-testid="move-save">
            Tambahkan ke rencana
          </button>
        </div>
      </form>
    </Sheet>
  )
}
