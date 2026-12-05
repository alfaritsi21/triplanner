import { formatDate, formatRupiah } from '../config/format'
import type { Expense, PlanItem, Trip } from '../lib/types'
import { spentByCategory, spentByDay, totalSpent } from '../utils/budget'
import { toDateKey, toTimeKey } from '../utils/date'

/* Breakdown per kategori + daftar pengeluaran per tanggal (terbaru di atas) */
export default function ExpenseList({
  trip,
  expenses,
  items,
  onEdit,
}: {
  trip: Trip
  expenses: Expense[]
  items: PlanItem[]
  onEdit: (expense: Expense) => void
}) {
  if (!expenses.length) return <p className="text-slate-600">Belum ada pengeluaran.</p>

  const total = totalSpent(expenses)
  const perDay = spentByDay(expenses)
  const newest = [...expenses].sort((a, b) => Date.parse(b.spent_at) - Date.parse(a.spent_at))

  return (
    <div className="space-y-6">
      <section className="card space-y-3" data-testid="category-breakdown">
        <h2 className="font-semibold">Per kategori</h2>
        {spentByCategory(expenses).map(({ category, amount }) => (
          <div key={category} data-testid="category-row">
            <div className="flex justify-between gap-3 text-sm">
              <span>{category}</span>
              <span>{formatRupiah(amount)}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-emerald-600" style={{ width: `${(amount * 100) / total}%` }} />
            </div>
          </div>
        ))}
      </section>

      {Object.keys(perDay)
        .sort()
        .reverse()
        .map((day) => (
          <section key={day}>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h2 className="font-semibold">
                {formatDate(day)}
                {(day < trip.start_date || day > trip.end_date) && (
                  <span className="ml-2 text-sm font-normal text-slate-500">Di luar tanggal trip</span>
                )}
              </h2>
              <span className="text-sm text-slate-600">{formatRupiah(perDay[day])}</span>
            </div>
            <ul className="space-y-2">
              {newest
                .filter((e) => toDateKey(e.spent_at) === day)
                .map((e) => {
                  const item = items.find((i) => i.id === e.plan_item_id)
                  return (
                    <li key={e.id}>
                      <button type="button" className="card flex w-full justify-between gap-3 text-left" onClick={() => onEdit(e)} data-testid="expense-item">
                        <span className="min-w-0">
                          <span className="block font-medium">{e.category}</span>
                          <span className="block text-sm break-words text-slate-600">
                            {[toTimeKey(e.spent_at), e.note, item && `↳ ${item.title}`].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                        <span className="shrink-0 font-medium">{formatRupiah(e.amount)}</span>
                      </button>
                    </li>
                  )
                })}
            </ul>
          </section>
        ))}
    </div>
  )
}
