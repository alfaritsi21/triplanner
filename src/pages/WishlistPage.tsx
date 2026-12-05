import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import CheckBox from '../components/CheckBox'
import MoveToPlan from '../components/MoveToPlan'
import PageHeader from '../components/PageHeader'
import TypeIcon from '../components/TypeIcon'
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
    <div className="space-y-3.5">
      <PageHeader title="Wishlist" />
      <button type="button" className="btn" onClick={() => setForm({})} data-testid="wishlist-add">
        + Tambah wishlist
      </button>

      {(loadError || toggleError) && (
        <p role="alert" className="text-sm text-danger">
          {loadError || toggleError}
        </p>
      )}
      {moved && (
        <p role="status" className="rounded-tile bg-mint-tile p-card text-sm font-semibold text-mint-ink shadow-mint" data-testid="move-done">
          "{moved.name}" masuk rencana {formatDate(moved.day)} di{' '}
          <Link to={`/trips/${moved.trip.id}`} className="underline">
            {moved.trip.name}
          </Link>
          .
        </p>
      )}
      {!items && !loadError && <p>Memuat…</p>}
      {items?.length === 0 && <p className="text-muted">Wishlist masih kosong.</p>}

      <ul className="space-y-2.5" data-testid="wishlist-list">
        {items?.map((item) => (
          <li key={item.id} className="card flex items-start gap-3" data-testid="wishlist-item">
            <TypeIcon type={item.type} />
            <div className="min-w-0 flex-1">
              <button type="button" className="block w-full text-left" onClick={() => setForm({ item })} data-testid="wishlist-edit">
                <span className={`block text-sm font-bold break-words ${item.is_visited ? 'text-muted line-through' : ''}`}>{item.name}</span>
                <span className="block text-xs text-muted">
                  {[item.city, PLAN_TYPES[item.type].label, item.estimated_cost > 0 && formatRupiah(item.estimated_cost)].filter(Boolean).join(' · ')}
                </span>
                {item.notes && <span className="mt-0.5 block text-xs break-words whitespace-pre-wrap text-muted">{item.notes}</span>}
              </button>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {trips && trips.length > 0 && (
                  <button
                    type="button"
                    className="btn-pill"
                    onClick={() => {
                      setMoved(undefined)
                      setMoving(item)
                    }}
                    data-testid="wishlist-move"
                  >
                    Pindahkan ke rencana
                  </button>
                )}
                {item.maps_url && (
                  <a href={item.maps_url} target="_blank" rel="noopener noreferrer" className="py-2 text-xs font-bold text-accent underline">
                    Buka Maps
                  </a>
                )}
              </div>
            </div>
            <CheckBox checked={item.is_visited} onChange={() => toggle(item)} aria-label={`Sudah dikunjungi: ${item.name}`} data-testid="wishlist-visited" />
          </li>
        ))}
      </ul>
      {trips?.length === 0 && Boolean(items?.length) && <p className="text-sm text-muted">Buat trip dulu untuk memindahkan wishlist ke rencana.</p>}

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
