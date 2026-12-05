import { useState, type FormEvent } from 'react'
import { CATEGORIES, type Category } from '../config/categories'
import { formatDate, formatRupiah, formatWeekday } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Expense, PlanItem } from '../lib/types'
import { remainingAfter } from '../utils/budget'
import { fromDateTimeInput, toDateKey, toDateTimeInput } from '../utils/date'
import { sortItems } from '../utils/plan'
import Chips from './Chips'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'
import RupiahInput from './RupiahInput'
import Sheet from './Sheet'

const LAST_CATEGORY = 'triplanner:kategori-terakhir'
const lastCategory = () => CATEGORIES.find((c) => c === localStorage.getItem(LAST_CATEGORY)) ?? CATEGORIES[0]

/*
 * Catat cepat (tanpa expense) atau edit pengeluaran.
 * Jalur tercepat: buka, ketik nominal, Simpan. Sisanya opsional.
 */
export default function ExpenseForm({
  tripId,
  tripName,
  remaining,
  items,
  expense,
  onClose,
  onSaved,
}: {
  tripId: string
  tripName: string
  remaining?: number // sisa budget sekarang; kosong kalau budget belum diisi / belum termuat
  items: PlanItem[]
  expense?: Expense
  onClose: () => void
  onSaved: () => void
}) {
  const initialWhen = expense ? toDateTimeInput(expense.spent_at) : ''
  const [amount, setAmount] = useState(expense?.amount ?? 0)
  const [category, setCategory] = useState<Category>(() => expense?.category ?? lastCategory())
  const [note, setNote] = useState(expense?.note ?? '')
  const [planItemId, setPlanItemId] = useState(expense?.plan_item_id ?? '')
  const [when, setWhen] = useState(initialWhen)
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')

  const day = when ? when.slice(0, 10) : toDateKey(expense?.spent_at)
  const after = remaining === undefined ? undefined : remainingAfter(remaining, amount, expense?.amount)

  function link(id: string) {
    setPlanItemId(id)
    const item = items.find((i) => i.id === id)
    if (item) setCategory(item.category)
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (amount <= 0) return setError('Isi nominalnya dulu.')

    setBusy(true)
    setError('')
    const values = {
      amount,
      category,
      note: note.trim(),
      plan_item_id: planItemId || null,
      // Tidak dikirim kalau tidak diubah: baru = waktu server sekarang, edit = waktu lama
      ...(when && when !== initialWhen && { spent_at: fromDateTimeInput(when) }),
    }
    const table = supabase.from('trip_expenses')
    const query = expense ? table.update(values).eq('id', expense.id) : table.insert({ ...values, trip_id: tripId })
    const { error } = await query.select('id').single()
    if (error) {
      setBusy(false)
      return setError(`Gagal menyimpan: ${error.message}`)
    }
    if (!expense) localStorage.setItem(LAST_CATEGORY, category)
    onSaved()
  }

  async function remove() {
    if (!expense) return
    setAsking(false)
    setBusy(true)
    const { error } = await supabase.from('trip_expenses').delete().eq('id', expense.id)
    if (error) {
      setBusy(false)
      return setError(`Gagal menghapus: ${error.message}`)
    }
    onSaved()
  }

  return (
    <>
    <Sheet title={expense ? 'Edit pengeluaran' : 'Catat pengeluaran'} subtitle={`${tripName} · ${formatWeekday(day)}`} onClose={onClose}>
      <form onSubmit={save} className="space-y-3" data-testid="expense-form">
        <div>
          <label className="block">
            <span className="field-label">Nominal</span>
            <span className="flex items-baseline gap-1.5 border-b-2 border-accent pt-1 pb-1.5">
              <span className="text-[22px] font-extrabold text-muted">Rp</span>
              <RupiahInput
                value={amount}
                onChange={setAmount}
                className="w-full min-w-0 flex-1 bg-transparent text-[34px] font-extrabold outline-none"
                data-autofocus={!expense || undefined}
                enterKeyHint="done"
                data-testid="expense-amount"
              />
            </span>
          </label>
          {after !== undefined && (
            <p className={`mt-2.5 inline-flex gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${after < 0 ? 'bg-pink-tile text-danger' : 'bg-peach text-accent-ink'}`} data-testid="expense-after">
              Sisa setelah ini <span>{formatRupiah(after)}</span>
            </p>
          )}
        </div>
        <Chips legend="Kategori" testId="expense-category" options={CATEGORIES} value={category} onChange={setCategory} />
        <label className="block">
          <span className="sr-only">Catatan</span>
          <input className="input text-sm" placeholder="Catatan (opsional), mis. es cendol Elizabeth" value={note} onChange={(e) => setNote(e.target.value)} data-testid="expense-note" />
        </label>

        <details className="group" open={Boolean(expense)}>
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-[13px] font-bold text-accent-ink [&::-webkit-details-marker]:hidden" data-testid="expense-more">
            Atur waktu &amp; tautkan ke rencana
            <Icon name="chevron" size={16} strokeWidth={2.4} className="group-open:rotate-180" />
          </summary>
          <div className="space-y-3 pt-1">
            <label className="block">
              <span className="field-label">Waktu (WIB){!expense && ', kosongkan untuk sekarang'}</span>
              <input className="input" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} data-testid="expense-when" />
            </label>
            <label className="block">
              <span className="field-label">Item rencana</span>
              <select className="input" value={planItemId} onChange={(e) => link(e.target.value)} data-testid="expense-plan-item">
                <option value="">Tidak ditautkan</option>
                {sortItems(items)
                  .sort((a, b) => a.day_date.localeCompare(b.day_date))
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      {formatDate(i.day_date)} · {i.title}
                    </option>
                  ))}
              </select>
            </label>
          </div>
        </details>

        {expense && (
          <button type="button" className="w-full py-2 text-sm font-bold text-danger" disabled={busy} onClick={() => setAsking(true)} data-testid="expense-delete">
            Hapus pengeluaran
          </button>
        )}

        <div className="sheet-footer space-y-2">
          {error && (
            <p role="alert" className="text-sm text-danger" data-testid="expense-error">
              {error}
            </p>
          )}
          <button className="btn" disabled={busy} data-testid="expense-save">
            Simpan
          </button>
        </div>
      </form>
    </Sheet>
    {asking && <ConfirmDialog title="Hapus pengeluaran?" message="Pengeluaran ini akan dihapus permanen." onConfirm={remove} onCancel={() => setAsking(false)} />}
    </>
  )
}
