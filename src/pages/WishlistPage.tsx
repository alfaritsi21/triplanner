import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import Icon from '../components/Icon'
import MapsPin from '../components/MapsPin'
import MoveToPlan from '../components/MoveToPlan'
import PageHeader from '../components/PageHeader'
import TypeDot from '../components/TypeDot'
import WishlistForm from '../components/WishlistForm'
import { PLAN_TYPES } from '../config/categories'
import { formatDate, formatDayMonth, formatRupiah } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Trip, WishlistItem } from '../lib/types'
import { fetchAll } from '../lib/useHomeData'
import { toDateKey } from '../utils/date'
import { nearestPlan, wishStatus, type LinkedPlan, type WishStatus } from '../utils/wishlist'

const SECTIONS: { status: WishStatus; title: string }[] = [
  { status: 'aktif', title: 'Aktif' },
  { status: 'direncanakan', title: 'Sudah direncanakan' },
  { status: 'dikunjungi', title: 'Sudah dikunjungi' },
]

/* Bank ide tempat/kuliner, dikelompokkan menurut status yang dihitung dari rencana tertaut */
export default function WishlistPage() {
  const [data, setData] = useState<{ items: WishlistItem[]; trips: Trip[]; plans: LinkedPlan[] }>()
  const [loadError, setLoadError] = useState('')
  // undefined = tertutup, {} = wishlist baru
  const [form, setForm] = useState<{ item?: WishlistItem }>()
  const [moving, setMoving] = useState<WishlistItem>()
  const [moved, setMoved] = useState<{ name: string; trip: Trip; day: string }>()

  const reload = useCallback(async () => {
    try {
      const [wishes, tripRows, plans] = await Promise.all([
        supabase.from('trip_wishlist').select('*').order('created_at', { ascending: false }),
        supabase.from('trip_trips').select('*').order('start_date', { ascending: false }),
        fetchAll<LinkedPlan>('trip_plan_items', 'wishlist_id, trip_id, day_date, is_done'),
      ])
      const error = wishes.error ?? tripRows.error
      if (error) throw error
      setData({ items: wishes.data as WishlistItem[], trips: tripRows.data as Trip[], plans })
      setLoadError('')
    } catch (e) {
      setLoadError(`Gagal memuat data: ${(e as { message: string }).message}`)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const items = data?.items
  const trips = data?.trips ?? []
  const plans = data?.plans ?? []
  const today = toDateKey()

  const card = (item: WishlistItem, status: WishStatus) => {
    const plan = status === 'direncanakan' ? nearestPlan(item.id, plans, today) : undefined
    const trip = trips.find((t) => t.id === plan?.trip_id)
    return (
      <li key={item.id} className="card relative flex items-start gap-3 hover:bg-field" data-testid="wishlist-item">
        <button type="button" className="row-button" aria-label={`Edit ${item.name}`} onClick={() => setForm({ item })} data-testid="wishlist-edit" />
        <TypeDot type={item.type} className="mt-[5px]" />
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-bold break-words ${status === 'dikunjungi' ? 'text-muted line-through' : ''}`}>{item.name}</p>
          <div className="flex items-center text-xs text-muted">
            {item.maps_url && <MapsPin url={item.maps_url} name={item.name} testId="wishlist-map" />}
            <span className="min-w-0">
              {[item.city, PLAN_TYPES[item.type].label, item.estimated_cost > 0 && formatRupiah(item.estimated_cost)].filter(Boolean).join(' · ')}
            </span>
          </div>
          {item.notes && <p className="mt-0.5 text-xs break-words whitespace-pre-wrap text-muted">{item.notes}</p>}
          {plan && trip && (
            <Link to={`/trips/${trip.id}`} className="relative z-10 mt-1 flex min-h-11 w-fit max-w-full items-center text-xs font-bold text-ink-soft underline decoration-dash underline-offset-4" data-testid="wishlist-trip-label">
              <span className="break-words">
                {trip.name} · {formatDayMonth(plan.day_date)}
                {plan.others > 0 && ` +${plan.others} lainnya`}
              </span>
            </Link>
          )}
          {trips.length > 0 && (
            <button
              type="button"
              // mt: jarak ini menjaga tengah kartu tetap membuka edit; -mb: tidak menambah ruang kosong di bawah
              className={`relative z-10 -mb-3 flex min-h-11 items-center text-[13px] font-bold text-accent-ink ${plan ? '' : 'mt-2'}`}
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
      </li>
    )
  }

  return (
    <div className="space-y-3.5">
      <PageHeader title="Wishlist" />
      <button type="button" className="btn-dashed" onClick={() => setForm({})} data-testid="wishlist-add">
        + Tambah wishlist
      </button>

      {loadError && (
        <p role="alert" className="text-sm text-danger">
          {loadError}
        </p>
      )}
      {moved && (
        <p role="status" className="card text-sm font-semibold text-mint-ink" data-testid="move-done">
          "{moved.name}" masuk rencana {formatDate(moved.day)} di{' '}
          <Link to={`/trips/${moved.trip.id}`} className="underline">
            {moved.trip.name}
          </Link>
          .
        </p>
      )}
      {!items && !loadError && <p>Memuat…</p>}
      {items?.length === 0 && <p className="text-muted">Wishlist masih kosong.</p>}

      <div className="space-y-3.5" data-testid="wishlist-list">
        {SECTIONS.map(({ status, title }) => {
          const list = items?.filter((i) => wishStatus(i, plans) === status) ?? []
          if (!list.length) return null
          const heading = (
            <h2 className="section-label">
              {title} <span className="font-semibold">{list.length}</span>
            </h2>
          )
          const cards = <ul className="space-y-2.5">{list.map((i) => card(i, status))}</ul>
          return status === 'aktif' ? (
            <section key={status} className="space-y-2.5" data-testid="wishlist-section-aktif">
              {heading}
              {cards}
            </section>
          ) : (
            // yang sudah dikunjungi tertutup secara default
            <details key={status} className="group/section" open={status === 'direncanakan'} data-testid={`wishlist-section-${status}`}>
              <summary className="flex min-h-11 list-none items-center justify-between gap-3 text-muted [&::-webkit-details-marker]:hidden" data-testid={`wishlist-toggle-${status}`}>
                {heading}
                <Icon name="chevron" size={18} strokeWidth={2.4} className="group-open/section:rotate-180" />
              </summary>
              <div className="pt-1">{cards}</div>
            </details>
          )
        })}
      </div>
      {data && trips.length === 0 && Boolean(items?.length) && <p className="text-sm text-muted">Buat trip dulu untuk memindahkan wishlist ke rencana.</p>}

      {form && (
        <WishlistForm
          item={form.item}
          visitedByPlan={plans.some((p) => p.wishlist_id === form.item?.id && p.is_done)}
          onClose={() => setForm(undefined)}
          onSaved={() => {
            setForm(undefined)
            reload()
          }}
        />
      )}
      {moving && (
        <MoveToPlan
          wish={moving}
          trips={trips}
          onClose={() => setMoving(undefined)}
          onMoved={(trip, day) => {
            setMoved({ name: moving.name, trip, day })
            setMoving(undefined)
            reload()
          }}
        />
      )}
    </div>
  )
}
