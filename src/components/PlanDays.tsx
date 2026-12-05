import { useState, type Dispatch, type SetStateAction } from 'react'
import { formatDate, formatRupiah, formatShort, formatWeekday } from '../config/format'
import { supabase } from '../lib/supabase'
import type { PlanItem, Trip } from '../lib/types'
import { toDateKey, tripDays } from '../utils/date'
import { sortItems, totalEstimate } from '../utils/plan'
import CheckBox from './CheckBox'
import PlanItemForm from './PlanItemForm'
import TypeIcon from './TypeIcon'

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
    <div className="flex items-center justify-between gap-3 bg-peach px-4 py-3 text-accent-ink">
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

  const row = (item: PlanItem, showDate = false) => (
    <li key={item.id} className="flex items-center gap-3 px-4 py-3" data-testid="plan-item">
      <TypeIcon type={item.type} />
      <div className="min-w-0 flex-1">
        <button type="button" className="flex w-full items-center gap-3 text-left" onClick={() => setEditing({ day: item.day_date, item })} data-testid="plan-edit">
          <span className="min-w-0 flex-1">
            <span className={`block text-sm font-bold break-words ${item.is_done ? 'text-muted line-through' : ''}`}>{item.title}</span>
            <span className="block text-xs text-muted">
              {[showDate && formatDate(item.day_date), item.start_time?.slice(0, 5).replace(':', '.'), item.category].filter(Boolean).join(' · ')}
            </span>
          </span>
          <span className={`shrink-0 text-[13px] font-bold ${item.is_done ? 'text-muted' : ''}`}>{formatRupiah(item.estimated_cost)}</span>
        </button>
        {item.notes && <p className="mt-0.5 text-xs break-words whitespace-pre-wrap text-muted">{item.notes}</p>}
        {item.maps_url && (
          <a href={item.maps_url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-xs font-bold text-accent underline">
            Buka Maps
          </a>
        )}
      </div>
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
              {list.length > 0 && <ul className="divide-y divide-line">{list.map((i) => row(i))}</ul>}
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
          <ul className="divide-y divide-line">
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
