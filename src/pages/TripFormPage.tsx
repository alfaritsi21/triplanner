import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog'
import PageHeader from '../components/PageHeader'
import RupiahInput from '../components/RupiahInput'
import { supabase } from '../lib/supabase'
import type { Trip, TripInput } from '../lib/types'
import { useTrip } from '../lib/useTrip'

const kosong: TripInput = { name: '', destination: '', start_date: '', end_date: '', budget_total: 0, notes: '' }

/* Buat dan edit trip. Saat edit, form baru muncul setelah data termuat. */
export default function TripFormPage() {
  const { tripId } = useParams()
  const { trip, error } = useTrip(tripId)

  if (error || (tripId && !trip))
    return (
      <>
        <PageHeader title="Edit trip" />
        <p role={error ? 'alert' : undefined} className={error ? 'text-sm text-danger' : ''}>
          {error || 'Memuat…'}
        </p>
      </>
    )
  return <TripForm key={tripId ?? 'new'} trip={trip} />
}

function TripForm({ trip }: { trip?: Trip }) {
  const navigate = useNavigate()
  const [form, setForm] = useState<TripInput>(() =>
    trip
      ? {
          name: trip.name,
          destination: trip.destination,
          start_date: trip.start_date,
          end_date: trip.end_date,
          budget_total: trip.budget_total,
          notes: trip.notes,
        }
      : kosong,
  )
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof TripInput>(key: K, value: TripInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  async function save(e: FormEvent) {
    e.preventDefault()
    const values = { ...form, name: form.name.trim(), destination: form.destination.trim() }
    if (!values.name) return setError('Nama trip wajib diisi.')
    if (values.end_date < values.start_date) return setError('Tanggal selesai tidak boleh sebelum tanggal mulai.')

    setBusy(true)
    setError('')
    const table = supabase.from('trip_trips')
    const query = trip ? table.update(values).eq('id', trip.id) : table.insert(values)
    const { data, error } = await query.select('id').single()
    if (error) {
      setBusy(false)
      return setError(`Gagal menyimpan: ${error.message}`)
    }
    navigate(`/trips/${data.id}`, { replace: true })
  }

  async function remove() {
    if (!trip) return
    setAsking(false)
    setBusy(true)
    const { error } = await supabase.from('trip_trips').delete().eq('id', trip.id)
    if (error) {
      setBusy(false)
      return setError(`Gagal menghapus: ${error.message}`)
    }
    navigate('/', { replace: true })
  }

  return (
    <>
    <PageHeader title={trip ? 'Edit trip' : 'Trip baru'} back={trip ? `/trips/${trip.id}` : '/'} />
    <form onSubmit={save} className="card space-y-4" data-testid="trip-form">

      <label className="block">
        <span className="field-label">Nama trip</span>
        <input className="input" required value={form.name} onChange={(e) => set('name', e.target.value)} data-testid="trip-name" />
      </label>
      <label className="block">
        <span className="field-label">Tujuan</span>
        <input className="input" value={form.destination} onChange={(e) => set('destination', e.target.value)} data-testid="trip-destination" />
      </label>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(8.75rem,1fr))] gap-3">
        <label className="block">
          <span className="field-label">Mulai</span>
          <input className="input" type="date" required value={form.start_date} onChange={(e) => set('start_date', e.target.value)} data-testid="trip-start" />
        </label>
        <label className="block">
          <span className="field-label">Selesai</span>
          <input className="input" type="date" required min={form.start_date} value={form.end_date} onChange={(e) => set('end_date', e.target.value)} data-testid="trip-end" />
        </label>
      </div>
      <label className="block">
        <span className="field-label">Total budget (Rp)</span>
        <RupiahInput value={form.budget_total} onChange={(v) => set('budget_total', v)} data-testid="trip-budget-input" />
      </label>
      <label className="block">
        <span className="field-label">Catatan</span>
        <textarea className="input" rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} data-testid="trip-notes" />
      </label>

      {error && (
        <p role="alert" className="text-sm text-danger" data-testid="trip-error">
          {error}
        </p>
      )}

      <button className="btn" disabled={busy} data-testid="trip-save">
        Simpan
      </button>
      <button type="button" className="btn-neutral" onClick={() => navigate(-1)}>
        Batal
      </button>
      {trip && (
        <button type="button" className="w-full py-2 text-sm font-bold text-danger" disabled={busy} onClick={() => setAsking(true)} data-testid="trip-delete">
          Hapus trip
        </button>
      )}
    </form>
    {asking && trip && (
      <ConfirmDialog
        title="Hapus trip?"
        message={`"${trip.name}" beserta semua rencana dan pengeluarannya akan dihapus permanen.`}
        onConfirm={remove}
        onCancel={() => setAsking(false)}
      />
    )}
    </>
  )
}
