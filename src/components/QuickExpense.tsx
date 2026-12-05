import { useState } from 'react'
import type { Trip } from '../lib/types'
import { useTripRows } from '../lib/useTripRows'
import ExpenseForm from './ExpenseForm'
import Fab from './Fab'

/* Catat cepat dari beranda, untuk trip yang sedang berjalan */
export default function QuickExpense({ trip, remaining, onSaved }: { trip: Trip; remaining?: number; onSaved: () => void }) {
  // gagal memuat item rencana tidak menghalangi pencatatan; hanya daftar tautannya yang kosong
  const { rows } = useTripRows('trip_plan_items', trip.id)
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <>
      <p role="status" className="text-sm font-semibold text-mint-ink empty:hidden" data-testid="quick-saved">
        {saved && `Pengeluaran tersimpan di "${trip.name}".`}
      </p>
      <Fab
        label={`Catat · ${trip.name}`}
        onClick={() => {
          setSaved(false)
          setOpen(true)
        }}
      />
      {open && (
        <ExpenseForm
          tripId={trip.id}
          tripName={trip.name}
          remaining={remaining}
          items={rows ?? []}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false)
            setSaved(true)
            onSaved()
          }}
        />
      )}
    </>
  )
}
