import { useState, type FormEvent } from 'react'
import { CATEGORIES, PLAN_TYPES, type PlanType } from '../config/categories'
import { supabase } from '../lib/supabase'
import type { PlanItem, PlanItemInput } from '../lib/types'
import { parseMapsUrl } from '../utils/url'
import Chips from './Chips'
import ConfirmDialog from './ConfirmDialog'
import RupiahInput from './RupiahInput'
import Sheet from './Sheet'

/* Tambah (item kosong, tanggal = day) atau edit item rencana */
export default function PlanItemForm({
  tripId,
  day,
  item,
  onClose,
  onSaved,
}: {
  tripId: string
  day: string
  item?: PlanItem
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<PlanItemInput>(() => ({
    day_date: item?.day_date ?? day,
    start_time: item?.start_time?.slice(0, 5) ?? null,
    title: item?.title ?? '',
    type: item?.type ?? 'kuliner',
    category: item?.category ?? PLAN_TYPES.kuliner.category,
    estimated_cost: item?.estimated_cost ?? 0,
    maps_url: item?.maps_url ?? null,
    notes: item?.notes ?? '',
  }))
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof PlanItemInput>(key: K, value: PlanItemInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  // Ganti jenis ikut mengganti kategori, kecuali kategorinya sudah dipilih sendiri
  const setType = (type: PlanType) =>
    setForm((f) => ({
      ...f,
      type,
      category: f.category === PLAN_TYPES[f.type].category ? PLAN_TYPES[type].category : f.category,
    }))

  async function save(e: FormEvent) {
    e.preventDefault()
    const title = form.title.trim()
    const maps_url = parseMapsUrl(form.maps_url ?? '')
    if (!title) return setError('Judul wajib diisi.')
    if (maps_url === undefined) return setError('Link Maps tidak valid.')

    setBusy(true)
    setError('')
    const values = { ...form, title, maps_url }
    const table = supabase.from('trip_plan_items')
    const query = item ? table.update(values).eq('id', item.id) : table.insert({ ...values, trip_id: tripId })
    const { error } = await query.select('id').single()
    if (error) {
      setBusy(false)
      return setError(`Gagal menyimpan: ${error.message}`)
    }
    onSaved()
  }

  async function remove() {
    if (!item) return
    setAsking(false)
    setBusy(true)
    const { error } = await supabase.from('trip_plan_items').delete().eq('id', item.id)
    if (error) {
      setBusy(false)
      return setError(`Gagal menghapus: ${error.message}`)
    }
    onSaved()
  }

  return (
    <>
    <Sheet title={item ? 'Edit rencana' : 'Tambah rencana'} onClose={onClose}>
      <form onSubmit={save} className="space-y-4" data-testid="plan-form">
        <label className="block">
          <span className="field-label">Judul</span>
          <input className="input" required data-autofocus={!item || undefined} value={form.title} onChange={(e) => set('title', e.target.value)} data-testid="plan-title" />
        </label>
        <Chips legend="Jenis" testId="plan-type" options={Object.keys(PLAN_TYPES) as PlanType[]} label={(t) => PLAN_TYPES[t].label} value={form.type} onChange={setType} />
        <Chips legend="Kategori" testId="plan-category" options={CATEGORIES} value={form.category} onChange={(v) => set('category', v)} />
        <label className="block">
          <span className="field-label">Estimasi biaya (Rp)</span>
          <RupiahInput value={form.estimated_cost} onChange={(v) => set('estimated_cost', v)} data-testid="plan-cost" />
        </label>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(8.75rem,1fr))] gap-3">
          <label className="block">
            <span className="field-label">Tanggal</span>
            <input className="input" type="date" required value={form.day_date} onChange={(e) => set('day_date', e.target.value)} data-testid="plan-date" />
          </label>
          <label className="block">
            <span className="field-label">Jam (opsional)</span>
            <input className="input" type="time" value={form.start_time ?? ''} onChange={(e) => set('start_time', e.target.value || null)} data-testid="plan-time" />
          </label>
        </div>
        <label className="block">
          <span className="field-label">Link Maps (opsional)</span>
          <input className="input" inputMode="url" value={form.maps_url ?? ''} onChange={(e) => set('maps_url', e.target.value)} data-testid="plan-maps" />
        </label>
        <label className="block">
          <span className="field-label">Catatan</span>
          <textarea className="input" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} data-testid="plan-notes" />
        </label>

        {item && (
          <button type="button" className="w-full py-2 text-sm font-bold text-danger" disabled={busy} onClick={() => setAsking(true)} data-testid="plan-delete">
            Hapus item
          </button>
        )}

        <div className="sheet-footer space-y-2">
          {error && (
            <p role="alert" className="text-sm text-danger" data-testid="plan-error">
              {error}
            </p>
          )}
          <button className="btn" disabled={busy} data-testid="plan-save">
            Simpan
          </button>
        </div>
      </form>
    </Sheet>
    {asking && item && (
      <ConfirmDialog
        title="Hapus item rencana?"
        message={`"${item.title}" dihapus dari rencana. Pengeluaran yang tertaut tetap disimpan.`}
        onConfirm={remove}
        onCancel={() => setAsking(false)}
      />
    )}
    </>
  )
}
