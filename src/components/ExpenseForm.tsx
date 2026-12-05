import { useState, type FormEvent } from 'react'
import { CATEGORIES, type Category } from '../config/categories'
import { formatDate } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Expense, PlanItem } from '../lib/types'
import { fromDateTimeInput, toDateTimeInput } from '../utils/date'
import { sortItems } from '../utils/plan'
import Chips from './Chips'
import ConfirmDialog from './ConfirmDialog'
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
  items,
  expense,
  onClose,
  onSaved,
}: {
  tripId: string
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
    <Sheet title={expense ? 'Edit pengeluaran' : 'Catat pengeluaran'} onClose={onClose}>
      <form onSubmit={save} className="space-y-3" data-testid="expense-form">
        <label className="block">
          <span className="mb-1 block text-sm">Nominal (Rp)</span>
          <RupiahInput value={amount} onChange={setAmount} data-autofocus={!expense || undefined} enterKeyHint="done" data-testid="expense-amount" />
        </label>
        <Chips legend="Kategori" testId="expense-category" options={CATEGORIES} value={category} onChange={setCategory} />
        <label className="block">
          <span className="mb-1 block text-sm">Catatan (opsional)</span>
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} data-testid="expense-note" />
        </label>

        <details open={Boolean(expense)}>
          <summary className="cursor-pointer py-2 text-sm text-slate-600" data-testid="expense-more">
            Waktu dan tautan rencana
          </summary>
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-sm">Waktu (WIB){!expense && ', kosongkan untuk sekarang'}</span>
              <input className="input" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} data-testid="expense-when" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm">Item rencana</span>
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
          <button type="button" className="w-full py-2 text-sm text-red-700" disabled={busy} onClick={() => setAsking(true)} data-testid="expense-delete">
            Hapus pengeluaran
          </button>
        )}

        <div className="sheet-footer space-y-2">
          {error && (
            <p role="alert" className="text-sm text-red-700" data-testid="expense-error">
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
