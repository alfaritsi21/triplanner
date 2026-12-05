import { useState } from 'react'
import type { Trip } from '../lib/types'
import { useTripRows } from '../lib/useTripRows'
import ExpenseForm from './ExpenseForm'
import Fab from './Fab'

/* Catat cepat dari beranda, untuk trip yang sedang berjalan */
export default function QuickExpense({ trip }: { trip: Trip }) {
  // gagal memuat item rencana tidak menghalangi pencatatan; hanya daftar tautannya yang kosong
  const { rows } = useTripRows('trip_plan_items', trip.id)
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <>
      <p role="status" className="text-sm text-emerald-700" data-testid="quick-saved">
        {saved && `Pengeluaran tersimpan di "${trip.name}".`}
      </p>
      <Fab
        onClick={() => {
          setSaved(false)
          setOpen(true)
        }}
      />
      {open && (
        <ExpenseForm
          tripId={trip.id}
          items={rows ?? []}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false)
            setSaved(true)
          }}
        />
      )}
    </>
  )
}
