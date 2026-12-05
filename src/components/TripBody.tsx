import { useState } from 'react'
import type { Expense, Trip } from '../lib/types'
import { useTripRows } from '../lib/useTripRows'
import { spentByDay, totalSpent } from '../utils/budget'
import { totalEstimate } from '../utils/plan'
import BudgetSummary from './BudgetSummary'
import ExpenseForm from './ExpenseForm'
import ExpenseList from './ExpenseList'
import Fab from './Fab'
import PlanDays from './PlanDays'

const tabs = { rencana: 'Rencana', pengeluaran: 'Pengeluaran' } as const

/* Isi detail trip: ringkasan budget, tab rencana/pengeluaran, dan tombol catat cepat */
export default function TripBody({ trip }: { trip: Trip }) {
  const plan = useTripRows('trip_plan_items', trip.id)
  const expenses = useTripRows('trip_expenses', trip.id)
  const [tab, setTab] = useState<keyof typeof tabs>('rencana')
  // undefined = tertutup, {} = pengeluaran baru
  const [form, setForm] = useState<{ expense?: Expense }>()
  const error = plan.error || expenses.error

  // Ringkasan baru ditampilkan kalau keduanya termuat, supaya tidak muncul angka 0 yang menyesatkan
  if (!plan.rows || !expenses.rows) return <p className={error ? 'text-sm text-red-700' : ''}>{error || 'Memuat…'}</p>

  return (
    <div className="space-y-4 pb-24">
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <BudgetSummary budget={trip.budget_total} estimate={totalEstimate(plan.rows)} spent={totalSpent(expenses.rows)} />

      <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200 p-1">
        {(Object.keys(tabs) as (keyof typeof tabs)[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className="rounded-md py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:shadow-sm"
            data-testid={`tab-${key}`}
          >
            {tabs[key]}
          </button>
        ))}
      </div>

      {tab === 'rencana' ? (
        <PlanDays
          trip={trip}
          items={plan.rows}
          setItems={plan.setRows}
          spent={spentByDay(expenses.rows)}
          reload={() => {
            plan.reload()
            expenses.reload() // hapus item rencana melepas tautan di pengeluaran
          }}
        />
      ) : (
        <ExpenseList trip={trip} expenses={expenses.rows} items={plan.rows} onEdit={(expense) => setForm({ expense })} />
      )}

      <Fab onClick={() => setForm({})} />
      {form && (
        <ExpenseForm
          tripId={trip.id}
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
