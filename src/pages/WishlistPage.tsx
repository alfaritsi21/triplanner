import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import MoveToPlan from '../components/MoveToPlan'
import WishlistForm from '../components/WishlistForm'
import { PLAN_TYPES } from '../config/categories'
import { formatDate, formatRupiah } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Trip, WishlistItem } from '../lib/types'

/* Daftar tempat/kuliner yang mau didatangi: belum dikunjungi di atas, lalu terbaru */
export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>()
  const [trips, setTrips] = useState<Trip[]>()
  const [loadError, setLoadError] = useState('')
  const [toggleError, setToggleError] = useState('')
  // undefined = tertutup, {} = wishlist baru
  const [form, setForm] = useState<{ item?: WishlistItem }>()
  const [moving, setMoving] = useState<WishlistItem>()
  const [moved, setMoved] = useState<{ name: string; trip: Trip; day: string }>()

  const reload = useCallback(async () => {
    const [wishes, tripRows] = await Promise.all([
      supabase.from('trip_wishlist').select('*').order('is_visited').order('created_at', { ascending: false }),
      supabase.from('trip_trips').select('*').order('start_date', { ascending: false }),
    ])
    const error = wishes.error ?? tripRows.error
    if (error) return setLoadError(`Gagal memuat data: ${error.message}`)
    setLoadError('')
    setItems(wishes.data as WishlistItem[])
    setTrips(tripRows.data as Trip[])
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  // Centang langsung berubah di layar; kalau gagal, muat ulang dari server
  async function toggle(item: WishlistItem) {
    const is_visited = !item.is_visited
    setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, is_visited } : i)))
    setToggleError('')
    const { error } = await supabase.from('trip_wishlist').update({ is_visited }).eq('id', item.id).select('id').single()
    if (error) {
      setToggleError(`Gagal menyimpan: ${error.message}`)
      reload()
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Wishlist</h1>
      <button type="button" className="btn" onClick={() => setForm({})} data-testid="wishlist-add">
        + Tambah wishlist
      </button>

      {(loadError || toggleError) && (
        <p role="alert" className="text-sm text-red-700">
          {loadError || toggleError}
        </p>
      )}
      {moved && (
        <p role="status" className="text-sm text-emerald-700" data-testid="move-done">
          "{moved.name}" masuk rencana {formatDate(moved.day)} di{' '}
          <Link to={`/trips/${moved.trip.id}`} className="underline">
            {moved.trip.name}
          </Link>
          .
        </p>
      )}
      {!items && !loadError && <p>Memuat…</p>}
      {items?.length === 0 && <p className="text-slate-600">Wishlist masih kosong.</p>}

      <ul className="space-y-2" data-testid="wishlist-list">
        {items?.map((item) => (
          <li key={item.id} className="card flex items-start gap-3" data-testid="wishlist-item">
            <input
              type="checkbox"
              className="mt-1 size-5 shrink-0 accent-emerald-700"
              checked={item.is_visited}
              onChange={() => toggle(item)}
              aria-label={`Sudah dikunjungi: ${item.name}`}
              data-testid="wishlist-visited"
            />
            <div className="min-w-0 flex-1">
              <button type="button" className="block w-full text-left" onClick={() => setForm({ item })} data-testid="wishlist-edit">
                <span className={`block font-medium break-words ${item.is_visited ? 'text-slate-400 line-through' : ''}`}>{item.name}</span>
                <span className="block text-sm text-slate-600">
                  {[item.city, PLAN_TYPES[item.type].label, item.estimated_cost > 0 && formatRupiah(item.estimated_cost)].filter(Boolean).join(' · ')}
                </span>
                {item.notes && <span className="block text-sm break-words whitespace-pre-wrap text-slate-500">{item.notes}</span>}
              </button>
              <div className="flex flex-wrap gap-x-4">
                {item.maps_url && (
                  <a href={item.maps_url} target="_blank" rel="noopener noreferrer" className="py-2 text-sm text-emerald-700 underline">
                    Buka Maps
                  </a>
                )}
                {trips && trips.length > 0 && (
                  <button
                    type="button"
                    className="py-2 text-sm font-medium text-emerald-700"
                    onClick={() => {
                      setMoved(undefined)
                      setMoving(item)
                    }}
                    data-testid="wishlist-move"
                  >
                    Pindahkan ke rencana
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {trips?.length === 0 && Boolean(items?.length) && (
        <p className="text-sm text-slate-600">Buat trip dulu untuk memindahkan wishlist ke rencana.</p>
      )}

      {form && (
        <WishlistForm
          item={form.item}
          onClose={() => setForm(undefined)}
          onSaved={() => {
            setForm(undefined)
            setToggleError('')
            reload()
          }}
        />
      )}
      {moving && trips && (
        <MoveToPlan
          wish={moving}
          trips={trips}
          onClose={() => setMoving(undefined)}
          onMoved={(trip, day) => {
            setMoved({ name: moving.name, trip, day })
            setMoving(undefined)
          }}
        />
      )}
    </div>
  )
}
