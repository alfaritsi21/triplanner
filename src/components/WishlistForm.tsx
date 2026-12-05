import { useState, type FormEvent } from 'react'
import { PLAN_TYPES, type PlanType } from '../config/categories'
import { supabase } from '../lib/supabase'
import type { WishlistInput, WishlistItem } from '../lib/types'
import { parseMapsUrl } from '../utils/url'
import Chips from './Chips'
import ConfirmDialog from './ConfirmDialog'
import RupiahInput from './RupiahInput'
import Sheet from './Sheet'

/* Tambah atau edit wishlist */
export default function WishlistForm({
  item,
  visitedByPlan,
  onClose,
  onSaved,
}: {
  item?: WishlistItem
  visitedByPlan?: boolean // sudah "dikunjungi" lewat rencana yang selesai
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<WishlistInput>(() => ({
    name: item?.name ?? '',
    city: item?.city ?? '',
    type: item?.type ?? 'kuliner',
    estimated_cost: item?.estimated_cost ?? 0,
    maps_url: item?.maps_url ?? null,
    notes: item?.notes ?? '',
    is_visited: item?.is_visited ?? false,
  }))
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof WishlistInput>(key: K, value: WishlistInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  async function save(e: FormEvent) {
    e.preventDefault()
    const name = form.name.trim()
    const maps_url = parseMapsUrl(form.maps_url ?? '')
    if (!name) return setError('Nama wajib diisi.')
    if (maps_url === undefined) return setError('Link Maps tidak valid.')

    setBusy(true)
    setError('')
    const values = { ...form, name, city: form.city.trim(), maps_url }
    const table = supabase.from('trip_wishlist')
    const query = item ? table.update(values).eq('id', item.id) : table.insert(values)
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
    const { error } = await supabase.from('trip_wishlist').delete().eq('id', item.id)
    if (error) {
      setBusy(false)
      return setError(`Gagal menghapus: ${error.message}`)
    }
    onSaved()
  }

  return (
    <>
      <Sheet title={item ? 'Edit wishlist' : 'Tambah wishlist'} onClose={onClose}>
        <form onSubmit={save} className="space-y-4" data-testid="wishlist-form">
          <label className="block">
            <span className="field-label">Nama tempat / kuliner</span>
            <input className="input" required data-autofocus={!item || undefined} value={form.name} onChange={(e) => set('name', e.target.value)} data-testid="wishlist-name" />
          </label>
          <label className="block">
            <span className="field-label">Kota</span>
            <input className="input" value={form.city} onChange={(e) => set('city', e.target.value)} data-testid="wishlist-city" />
          </label>
          <Chips legend="Jenis" testId="wishlist-type" options={Object.keys(PLAN_TYPES) as PlanType[]} label={(t) => PLAN_TYPES[t].label} value={form.type} onChange={(v) => set('type', v)} />
          <label className="block">
            <span className="field-label">Estimasi biaya (Rp)</span>
            <RupiahInput value={form.estimated_cost} onChange={(v) => set('estimated_cost', v)} data-testid="wishlist-cost" />
          </label>
          <label className="block">
            <span className="field-label">Link Maps (opsional)</span>
            <input className="input" inputMode="url" value={form.maps_url ?? ''} onChange={(e) => set('maps_url', e.target.value)} data-testid="wishlist-maps" />
          </label>
          <label className="block">
            <span className="field-label">Catatan</span>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} data-testid="wishlist-notes" />
          </label>
          <div>
            <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
              <input type="checkbox" className="size-6 shrink-0 accent-success" checked={form.is_visited} onChange={(e) => set('is_visited', e.target.checked)} data-testid="wishlist-visited-toggle" />
              Sudah pernah dikunjungi
            </label>
            {visitedByPlan && <p className="text-xs text-muted">Rencana dari tempat ini sudah selesai, jadi tetap terhitung dikunjungi.</p>}
          </div>
          {item && (
            <button type="button" className="w-full py-2 text-sm font-bold text-danger" disabled={busy} onClick={() => setAsking(true)} data-testid="wishlist-delete">
              Hapus dari wishlist
            </button>
          )}

          <div className="sheet-footer space-y-2">
            {error && (
              <p role="alert" className="text-sm text-danger" data-testid="wishlist-error">
                {error}
              </p>
            )}
            <button className="btn" disabled={busy} data-testid="wishlist-save">
              Simpan
            </button>
          </div>
        </form>
      </Sheet>
      {asking && item && (
        <ConfirmDialog title="Hapus dari wishlist?" message={`"${item.name}" akan dihapus permanen.`} onConfirm={remove} onCancel={() => setAsking(false)} />
      )}
    </>
  )
}
