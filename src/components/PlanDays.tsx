import { useState, type Dispatch, type SetStateAction } from 'react'
import { PLAN_TYPES } from '../config/categories'
import { formatDate, formatRupiah } from '../config/format'
import { supabase } from '../lib/supabase'
import type { PlanItem, Trip } from '../lib/types'
import { toDateKey, tripDays } from '../utils/date'
import { sortItems, totalEstimate } from '../utils/plan'
import PlanItemForm from './PlanItemForm'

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

  const totals = (estimate: number, actual: number) => (
    <p className="mb-2 text-sm text-slate-600">
      Estimasi <span data-testid="day-estimate">{formatRupiah(estimate)}</span> · Realisasi{' '}
      <span className={actual > estimate ? 'font-medium text-amber-700' : ''} data-testid="day-spent">
        {formatRupiah(actual)}
      </span>
    </p>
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
    <li key={item.id} className="card flex items-start gap-3" data-testid="plan-item">
      <input
        type="checkbox"
        className="mt-1 size-5 shrink-0 accent-emerald-700"
        checked={item.is_done}
        onChange={() => toggle(item)}
        aria-label={`Selesai: ${item.title}`}
        data-testid="plan-done"
      />
      <div className="min-w-0 flex-1">
        <button type="button" className="block w-full text-left" onClick={() => setEditing({ day: item.day_date, item })} data-testid="plan-edit">
          <span className={`block font-medium break-words ${item.is_done ? 'text-slate-400 line-through' : ''}`}>
            {item.start_time && `${item.start_time.slice(0, 5)} · `}
            {item.title}
          </span>
          <span className="block text-sm text-slate-600">
            {showDate && `${formatDate(item.day_date)} · `}
            {PLAN_TYPES[item.type].label} · {formatRupiah(item.estimated_cost)}
          </span>
          {item.notes && <span className="block text-sm break-words whitespace-pre-wrap text-slate-500">{item.notes}</span>}
        </button>
        {item.maps_url && (
          <a href={item.maps_url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-sm text-emerald-700 underline">
            Buka Maps
          </a>
        )}
      </div>
    </li>
  )

  return (
    <div className="space-y-6" data-testid="plan-days">
      {toggleError && (
        <p role="alert" className="text-sm text-red-700">
          {toggleError}
        </p>
      )}

      {days.map((day, index) => {
        const list = sortItems(items.filter((i) => i.day_date === day))
        return (
          <section key={day} data-testid={`day-${day}`}>
              <h2 className="font-semibold">
                Hari {index + 1} · {formatDate(day)}
                {day === today && <span className="ml-2 text-sm text-emerald-700">Hari ini</span>}
              </h2>
            {totals(totalEstimate(list), spent[day] ?? 0)}
            <ul className="space-y-2">{list.map((i) => row(i))}</ul>
            <button type="button" className="mt-2 py-2 text-sm font-medium text-emerald-700" onClick={() => setEditing({ day })} data-testid="plan-add">
              + Tambah rencana
            </button>
          </section>
        )
      })}

      {(outside.length > 0 || outsideSpent > 0) && (
        <section data-testid="day-outside">
          <h2 className="font-semibold">Di luar tanggal trip</h2>
          {totals(totalEstimate(outside), outsideSpent)}
          <ul className="space-y-2">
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
