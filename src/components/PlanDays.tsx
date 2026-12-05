import { useState, type Dispatch, type SetStateAction } from 'react'
import { formatDate, formatRupiah, formatShort, formatWeekday } from '../config/format'
import { PLAN_TYPES } from '../config/categories'
import { supabase } from '../lib/supabase'
import type { PlanItem, Trip } from '../lib/types'
import { toDateKey, tripDays } from '../utils/date'
import { sortItems, totalEstimate } from '../utils/plan'
import CheckBox from './CheckBox'
import PlanItemForm from './PlanItemForm'
import MapsPin from './MapsPin'

// warna titik timeline per jenis rencana
const dot = { kuliner: 'bg-accent', tempat: 'bg-sky-ink', aktivitas: 'bg-violet-ink' }

/* Rencana dikelompokkan per tanggal trip */
export default function PlanDays({
  trip,
  items,
  setItems,
  spent,
  reload,
}: {
  trip: Trip
  items: PlanItem[]
  setItems: Dispatch<SetStateAction<PlanItem[] | undefined>>
  spent: Record<string, number> // realisasi per tanggal
  reload: () => void
}) {
  const [editing, setEditing] = useState<{ day: string; item?: PlanItem }>()
  const [toggleError, setToggleError] = useState('')

  const days = tripDays(trip.start_date, trip.end_date)
  const outside = items.filter((i) => !days.includes(i.day_date))
  const today = toDateKey()
  const outsideSpent = Object.entries(spent).reduce((sum, [day, amount]) => (days.includes(day) ? sum : sum + amount), 0)

  // Kepala kartu hari: judul di kiri, "realisasi / estimasi" di kanan
  const head = (title: string, estimate: number, actual: number, isToday = false) => (
    <div className="card-row flex items-center justify-between gap-3 bg-peach text-accent-ink">
      <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-extrabold">
        {title}
        {isToday && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">Hari ini</span>}
      </h2>
      <p className="shrink-0 text-xs font-bold">
        <span className="sr-only">Realisasi </span>
        <span className={actual > estimate ? 'text-danger' : ''} data-testid="day-spent">
          {formatShort(actual)}
        </span>
        {' / '}
        <span className="sr-only">estimasi </span>
        <span data-testid="day-estimate">{formatShort(estimate)}</span>
      </p>
    </div>
  )

  // Centang langsung berubah di layar; kalau gagal, muat ulang dari server
  async function toggle(item: PlanItem) {
    const is_done = !item.is_done
    setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, is_done } : i)))
    setToggleError('')
    const { error } = await supabase.from('trip_plan_items').update({ is_done }).eq('id', item.id).select('id').single()
    if (error) {
      setToggleError(`Gagal menyimpan: ${error.message}`)
      reload()
    }
  }

  // Satu baris timeline: jam, titik jenis, isi, nominal, centang
  const row = (item: PlanItem, showDate = false) => (
    <li key={item.id} className="group card-row relative flex items-center gap-2 hover:bg-field max-[359px]:gap-1.5" data-testid="plan-item">
      <button type="button" className="row-button" aria-label={`Edit ${item.title}`} onClick={() => setEditing({ day: item.day_date, item })} data-testid="plan-edit" />
      <span className="w-10 shrink-0 text-right text-[13px] font-semibold text-muted max-[359px]:w-8.5 max-[359px]:text-xs">{item.start_time?.slice(0, 5).replace(':', '.') ?? '—'}</span>
      <span className="pointer-events-none relative flex w-2.5 shrink-0 justify-center self-stretch">
        {/* garis menyambung antar baris; dipotong di titik pertama dan terakhir */}
        <span aria-hidden="true" className="absolute -inset-y-row-y w-px bg-check group-first:top-1/2 group-last:bottom-1/2" />
        <span role="img" aria-label={PLAN_TYPES[item.type].label} className={`relative my-auto size-2.5 rounded-full ring-2 ring-white ${dot[item.type]}`} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-bold break-words ${item.is_done ? 'text-muted line-through' : ''}`}>{item.title}</p>
        <div className="flex items-center text-xs text-muted">
          {item.maps_url && <MapsPin url={item.maps_url} name={item.title} testId="plan-map" />}
          <span className="min-w-0 truncate">{[showDate && formatDate(item.day_date), item.category].filter(Boolean).join(' · ')}</span>
        </div>
        {item.notes && <p className="truncate text-xs text-muted">{item.notes}</p>}
      </div>
      <span className={`shrink-0 text-[13px] font-bold max-[359px]:text-xs ${item.is_done ? 'text-muted' : ''}`}>{formatRupiah(item.estimated_cost)}</span>
      <CheckBox checked={item.is_done} onChange={() => toggle(item)} aria-label={`Selesai: ${item.title}`} data-testid="plan-done" />
    </li>
  )

  return (
    <div className="space-y-3.5" data-testid="plan-days">
      {toggleError && (
        <p role="alert" className="text-sm text-danger">
          {toggleError}
        </p>
      )}

      {days.map((day) => {
        const list = sortItems(items.filter((i) => i.day_date === day))
        return (
          <section key={day} className="space-y-2.5" data-testid={`day-${day}`}>
            <div className="card overflow-hidden p-0">
              {head(formatWeekday(day), totalEstimate(list), spent[day] ?? 0, day === today)}
              {list.length > 0 && <ul className="py-1">{list.map((i) => row(i))}</ul>}
            </div>
            <button type="button" className="btn-dashed" onClick={() => setEditing({ day })} data-testid="plan-add">
              + Tambah rencana
            </button>
          </section>
        )
      })}

      {(outside.length > 0 || outsideSpent > 0) && (
        <section className="card overflow-hidden p-0" data-testid="day-outside">
          {head('Di luar tanggal trip', totalEstimate(outside), outsideSpent)}
          <ul className="py-1">
            {sortItems(outside)
              .sort((a, b) => a.day_date.localeCompare(b.day_date))
              .map((i) => row(i, true))}
          </ul>
        </section>
      )}

      {editing && (
        <PlanItemForm
          tripId={trip.id}
          day={editing.day}
          item={editing.item}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined)
            setToggleError('')
            reload()
          }}
        />
      )}
    </div>
  )
}
