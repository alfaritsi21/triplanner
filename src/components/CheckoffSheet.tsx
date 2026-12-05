import { useState, type FormEvent } from 'react'
import { CATEGORIES, type Category } from '../config/categories'
import { formatRupiah } from '../config/format'
import { supabase } from '../lib/supabase'
import type { PlanItem } from '../lib/types'
import { costDiff, newId, twoSteps } from '../utils/checkoff'
import Chips from './Chips'
import RupiahInput from './RupiahInput'
import Sheet from './Sheet'

/*
 * "Selesaikan rencana": catat biaya aktual sekaligus menandai item selesai.
 * onChanged dipanggil setelah setiap percobaan simpan (berhasil atau tidak) untuk memuat ulang data.
 */
export default function CheckoffSheet({
  item,
  onClose,
  onChanged,
}: {
  item: PlanItem
  onClose: () => void
  onChanged: () => Promise<unknown>
}) {
  const [amount, setAmount] = useState(0)
  const [category, setCategory] = useState<Category>(item.category)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // satu id selama sheet terbuka: "coba lagi" menimpa baris yang sama, tidak menggandakan
  const [expenseId] = useState(newId)
  const diff = costDiff(amount, item.estimated_cost)

  const setDone = (is_done: boolean) => supabase.from('trip_plan_items').update({ is_done }).eq('id', item.id)
  const markDone = () => setDone(true).select('id').single()

  async function finish(failure: string) {
    await onChanged()
    if (!failure) return onClose()
    setError(failure)
    setBusy(false)
  }

  async function saveWithCost(e: FormEvent) {
    e.preventDefault()
    if (amount <= 0 || busy) return
    setBusy(true)
    setError('')
    // spent_at tidak dikirim: diisi waktu server sekarang, dikelompokkan sebagai WIB saat ditampilkan
    const failed = await twoSteps(
      () =>
        supabase
          .from('trip_expenses')
          .upsert({ id: expenseId, trip_id: item.trip_id, plan_item_id: item.id, amount, category })
          .select('id')
          .single(),
      markDone,
      // batalkan: uncheck dulu, baru hapus. Kalau uncheck gagal, pengeluaran dibiarkan (centang lagi tidak dobel).
      async () => {
        const undone = await setDone(false)
        return undone.error ? undone : await supabase.from('trip_expenses').delete().eq('id', expenseId)
      },
    )
    await finish(
      !failed
        ? ''
        : failed.undone
          ? `Gagal menyimpan: ${failed.message}. Tidak ada yang berubah.`
          : `Gagal menyimpan: ${failed.message}. Cek koneksi lalu coba lagi (tidak akan dobel).`,
    )
  }

  async function saveWithoutCost() {
    setBusy(true)
    setError('')
    const { error } = await markDone()
    await finish(error ? `Gagal menyimpan: ${error.message}` : '')
  }

  return (
    <Sheet title="Selesaikan rencana" onClose={onClose}>
      <form onSubmit={saveWithCost} className="space-y-3" data-testid="checkoff-sheet">
        <div data-testid="checkoff-info">
          <p className="font-bold break-words">{item.title}</p>
          <p className="text-xs text-muted">
            {[item.start_time?.slice(0, 5).replace(':', '.'), item.category, `Rencana: ${formatRupiah(item.estimated_cost)}`].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div>
          <label className="block">
            <span className="field-label">Biaya aktual</span>
            <span className="flex items-baseline gap-1.5 border-b-2 border-accent pt-1 pb-1.5">
              <span className="text-[22px] font-extrabold text-muted">Rp</span>
              <RupiahInput
                value={amount}
                onChange={setAmount}
                className="w-full min-w-0 flex-1 bg-transparent text-[34px] font-extrabold outline-none placeholder:text-muted/45"
                placeholder={item.estimated_cost.toLocaleString('id-ID')}
                data-autofocus
                enterKeyHint="done"
                data-testid="checkoff-amount"
              />
            </span>
          </label>
          <div className="mt-2 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1">
            {item.estimated_cost > 0 && (
              <button type="button" className="btn-pill border border-chip-line" onClick={() => setAmount(item.estimated_cost)} data-testid="checkoff-same">
                Sama dengan rencana
              </button>
            )}
            <p aria-live="polite" className={`text-xs font-bold ${diff?.over ? 'text-amber' : 'text-mint-ink'}`} data-testid="checkoff-diff">
              {diff && (diff.over ? `lebih ${formatRupiah(diff.amount)} dari rencana` : `hemat ${formatRupiah(diff.amount)}`)}
            </p>
          </div>
        </div>
        <Chips legend="Kategori" testId="checkoff-category" options={CATEGORIES} value={category} onChange={setCategory} />

        <div className="sheet-footer space-y-2">
          {error && (
            <p role="alert" className="text-sm text-danger" data-testid="checkoff-error">
              {error}
            </p>
          )}
          <button className="btn" disabled={busy || amount <= 0} data-testid="checkoff-submit">
            Selesai &amp; catat
          </button>
          <button type="button" className="btn-neutral py-2.5 text-sm" disabled={busy} onClick={saveWithoutCost} data-testid="checkoff-nocost">
            Selesai tanpa biaya
          </button>
        </div>
      </form>
    </Sheet>
  )
}
