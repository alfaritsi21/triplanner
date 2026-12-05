import { useState } from 'react'
import type { Expense, Trip } from '../lib/types'
import { useTripRows } from '../lib/useTripRows'
import { daysLeft, totalSpent } from '../utils/budget'
import { toDateKey } from '../utils/date'
import { totalEstimate } from '../utils/plan'
import BudgetSummary from './BudgetSummary'
import ExpenseForm from './ExpenseForm'
import ExpenseList from './ExpenseList'
import Fab from './Fab'
import PlanDays from './PlanDays'
import Tabs from './Tabs'

/* Isi detail trip: ringkasan budget, tab rencana/pengeluaran, dan tombol catat cepat */
export default function TripBody({ trip }: { trip: Trip }) {
  const plan = useTripRows('trip_plan_items', trip.id)
  const expenses = useTripRows('trip_expenses', trip.id)
  const [tab, setTab] = useState<'rencana' | 'pengeluaran'>('rencana')
  // undefined = tertutup, {} = pengeluaran baru
  const [form, setForm] = useState<{ expense?: Expense }>()
  const error = plan.error || expenses.error

  // Ringkasan baru ditampilkan kalau keduanya termuat, supaya tidak muncul angka 0 yang menyesatkan
  if (!plan.rows || !expenses.rows) return <p className={error ? 'text-sm text-danger' : ''}>{error || 'Memuat…'}</p>

  const spent = totalSpent(expenses.rows)

  return (
    <div className="has-fab space-y-3.5">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <BudgetSummary budget={trip.budget_total} estimate={totalEstimate(plan.rows)} spent={spent} days={daysLeft(trip.start_date, trip.end_date, toDateKey())} />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'rencana', label: 'Rencana', count: plan.rows.length },
          { key: 'pengeluaran', label: 'Pengeluaran', count: expenses.rows.length },
        ]}
      />

      {tab === 'rencana' ? (
        <PlanDays
          trip={trip}
          items={plan.rows}
          setItems={plan.setRows}
          expenses={expenses.rows}
          // pengeluaran ikut dimuat: hapus item melepas tautan, selesai/batal selesai mengubah pengeluaran
          reload={() => Promise.all([plan.reload(), expenses.reload()])}
        />
      ) : (
        <ExpenseList trip={trip} expenses={expenses.rows} items={plan.rows} onEdit={(expense) => setForm({ expense })} />
      )}

      <Fab label="Catat pengeluaran" onClick={() => setForm({})} />
      {form && (
        <ExpenseForm
          tripId={trip.id}
          tripName={trip.name}
          remaining={trip.budget_total > 0 ? trip.budget_total - spent : undefined}
          items={plan.rows}
          expense={form.expense}
          onClose={() => setForm(undefined)}
          onSaved={() => {
            setForm(undefined)
            expenses.reload()
          }}
        />
      )}
    </div>
  )
}
