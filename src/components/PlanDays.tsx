import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { formatDate, formatRupiah, formatShort, formatWeekday } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Expense, PlanItem, Trip } from '../lib/types'
import { spentByDay, totalSpent } from '../utils/budget'
import { rowAmount, twoSteps } from '../utils/checkoff'
import { toDateKey, tripDays } from '../utils/date'
import { sortItems, totalEstimate } from '../utils/plan'
import CheckBox from './CheckBox'
import CheckoffSheet from './CheckoffSheet'
import PlanItemForm from './PlanItemForm'
import TypeDot from './TypeDot'
import MapsPin from './MapsPin'
import UncheckDialog from './UncheckDialog'

/* Rencana dikelompokkan per tanggal trip */
export default function PlanDays({
  trip,
  items,
  setItems,
  expenses,
  reload,
}: {
  trip: Trip
  items: PlanItem[]
  setItems: Dispatch<SetStateAction<PlanItem[] | undefined>>
  expenses: Expense[]
  reload: () => Promise<unknown>
}) {
  const [editing, setEditing] = useState<{ day: string; item?: PlanItem }>()
  const [toggleError, setToggleError] = useState('')
  const [finishing, setFinishing] = useState<PlanItem>() // sheet "Selesaikan rencana"
  const [unchecking, setUnchecking] = useState<PlanItem>() // dialog batal selesai
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const spent = spentByDay(expenses) // realisasi per tanggal
  const linkedTo = (item: PlanItem) => expenses.filter((e) => e.plan_item_id === item.id)

  const days = tripDays(trip.start_date, trip.end_date)
  const outside = items.filter((i) => !days.includes(i.day_date))
  const today = toDateKey()
  const outsideSpent = Object.entries(spent).reduce((sum, [day, amount]) => (days.includes(day) ? sum : sum + amount), 0)

  // Kepala kartu hari: tanggal di kiri, "realisasi / estimasi" kecil di kanan
  const head = (title: string, estimate: number, actual: number, isToday = false) => (
    <div className="card-row flex items-center justify-between gap-3">
      <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-extrabold">
        {title}
        {isToday && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">Hari ini</span>}
      </h2>
      <p className="shrink-0 text-xs text-muted">
        <span className="sr-only">Realisasi </span>
        <span className={estimate > 0 && actual > estimate ? 'font-bold text-danger' : ''} data-testid="day-spent">
          {formatShort(actual)}
        </span>
        {' / '}
        <span className="sr-only">estimasi </span>
        <span data-testid="day-estimate">{formatShort(estimate)}</span>
      </p>
    </div>
  )

  // Centang langsung berubah di layar; kalau gagal, muat ulang dari server
  const setDoneLocal = (item: PlanItem, is_done: boolean) => setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, is_done } : i)))
  const updateDone = (item: PlanItem, is_done: boolean) => supabase.from('trip_plan_items').update({ is_done }).eq('id', item.id).select('id').single()

  async function setDone(item: PlanItem, is_done: boolean) {
    setDoneLocal(item, is_done)
    setToggleError('')
    const { error } = await updateDone(item, is_done)
    if (error) {
      setToggleError(`Gagal menyimpan: ${error.message}`)
      reload()
    }
    return !error
  }

  // Tap centang. Belum selesai tanpa pengeluaran: tanya biayanya dulu, jangan langsung tercentang.
  async function toggle(item: PlanItem) {
    setToast('')
    const linked = linkedTo(item).length > 0
    if (item.is_done) return linked ? setUnchecking(item) : void setDone(item, false)
    if (!linked) return setFinishing(item)
    if (await setDone(item, true)) setToast('Selesai. Biayanya sudah tercatat sebelumnya.')
  }

  // Batal selesai sekaligus hapus pengeluaran tertaut; gagal hapus = item dicentang lagi
  async function uncheckAndDelete(item: PlanItem) {
    setUnchecking(undefined)
    setDoneLocal(item, false)
    setToggleError('')
    const failed = await twoSteps(
      () => updateDone(item, false),
      () => supabase.from('trip_expenses').delete().eq('plan_item_id', item.id),
      () => updateDone(item, true),
    )
    if (failed) setToggleError(`Gagal menghapus: ${failed.message}${failed.undone ? '. Tidak ada yang berubah.' : '. Cek tab Pengeluaran.'}`)
    await reload()
  }

  // Satu baris timeline: jam, titik jenis, isi, nominal, centang
  const row = (item: PlanItem, showDate = false) => {
    const { amount, struck } = rowAmount(item, linkedTo(item))
    return (
      <li key={item.id} className="group card-row relative flex items-center gap-2 hover:bg-field max-[359px]:gap-1.5" data-testid="plan-item">
        <button type="button" className="row-button" aria-label={`Edit ${item.title}`} onClick={() => setEditing({ day: item.day_date, item })} data-testid="plan-edit" />
        <span className="w-10 shrink-0 text-right text-[13px] font-semibold text-muted max-[359px]:w-8.5 max-[359px]:text-xs">{item.start_time?.slice(0, 5).replace(':', '.') ?? '—'}</span>
        <span className="pointer-events-none relative flex w-2.5 shrink-0 justify-center self-stretch">
          {/* garis menyambung antar baris; dipotong di titik pertama dan terakhir */}
          <span aria-hidden="true" className="absolute -inset-y-row-y w-px bg-check group-first:top-1/2 group-last:bottom-1/2" />
          <TypeDot type={item.type} className="relative my-auto ring-2 ring-white" />
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-bold break-words ${item.is_done ? 'text-muted line-through' : ''}`}>{item.title}</p>
          <div className="flex items-center text-xs text-muted">
            {item.maps_url && <MapsPin url={item.maps_url} name={item.title} testId="plan-map" />}
            <span className="min-w-0 truncate">{[showDate && formatDate(item.day_date), item.category].filter(Boolean).join(' · ')}</span>
          </div>
          {item.notes && <p className="truncate text-xs text-muted">{item.notes}</p>}
        </div>
        <span className={`shrink-0 text-right text-[13px] font-bold max-[359px]:text-xs ${item.is_done ? 'text-muted' : ''}`}>
          <span className={amount === undefined ? 'text-[11px] font-semibold' : ''} data-testid="plan-amount">
            {amount === undefined ? 'tanpa biaya' : formatRupiah(amount)}
          </span>
          {struck !== undefined && (
            <s className="block text-[11px] font-semibold text-muted" data-testid="plan-amount-estimate">
              <span className="sr-only">Estimasi </span>
              {formatRupiah(struck)}
            </s>
          )}
        </span>
        <CheckBox checked={item.is_done} onChange={() => toggle(item)} aria-label={`Selesai: ${item.title}`} data-testid="plan-done" />
      </li>
    )
  }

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
              {list.length > 0 && <ul className="border-t border-line py-1">{list.map((i) => row(i))}</ul>}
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
          <ul className="border-t border-line py-1">
            {sortItems(outside)
              .sort((a, b) => a.day_date.localeCompare(b.day_date))
              .map((i) => row(i, true))}
          </ul>
        </section>
      )}

      <p
        role="status"
        className="pointer-events-none fixed inset-x-page bottom-[calc(6rem+env(safe-area-inset-bottom))] z-30 mx-auto w-fit rounded-full bg-ink px-4 py-2.5 text-center text-[13px] font-bold text-white shadow-card empty:hidden"
        data-testid="plan-toast"
      >
        {toast}
      </p>

      {finishing && <CheckoffSheet item={finishing} onClose={() => setFinishing(undefined)} onChanged={reload} />}

      {unchecking && (
        <UncheckDialog
          title={unchecking.title}
          count={linkedTo(unchecking).length}
          total={totalSpent(linkedTo(unchecking))}
          onDelete={() => uncheckAndDelete(unchecking)}
          onKeep={() => {
            setUnchecking(undefined)
            setDone(unchecking, false)
          }}
          onCancel={() => setUnchecking(undefined)}
        />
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
