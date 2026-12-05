import { formatRupiah, formatWeekday } from '../config/format'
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
  if (!expenses.length) return <p className="card text-center text-sm text-muted">Belum ada pengeluaran.</p>

  const total = totalSpent(expenses)
  const perDay = spentByDay(expenses)
  const newest = [...expenses].sort((a, b) => Date.parse(b.spent_at) - Date.parse(a.spent_at))

  return (
    <div className="space-y-3.5">
      <section className="card space-y-3" data-testid="category-breakdown">
        <h2 className="text-[15px] font-extrabold">Per kategori</h2>
        {spentByCategory(expenses).map(({ category, amount }) => (
          <div key={category} data-testid="category-row">
            <div className="flex justify-between gap-3 text-[13px] font-bold">
              <span>{category}</span>
              <span>{formatRupiah(amount)}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-track">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(amount * 100) / total}%` }} />
            </div>
          </div>
        ))}
      </section>

      {Object.keys(perDay)
        .sort()
        .reverse()
        .map((day) => (
          <section key={day} className="card overflow-hidden p-0">
            <div className="card-row flex items-center justify-between gap-3 border-b border-line">
              <h2 className="text-[15px] font-extrabold">
                {formatWeekday(day)}
                {(day < trip.start_date || day > trip.end_date) && <span className="ml-2 text-xs font-semibold text-muted">Di luar tanggal trip</span>}
              </h2>
              <span className="shrink-0 text-xs text-muted">{formatRupiah(perDay[day])}</span>
            </div>
            <ul className="divide-y divide-line">
              {newest
                .filter((e) => toDateKey(e.spent_at) === day)
                .map((e) => {
                  const item = items.find((i) => i.id === e.plan_item_id)
                  return (
                    <li key={e.id}>
                      <button type="button" className="flex w-full items-center justify-between gap-3 card-row text-left hover:bg-field" onClick={() => onEdit(e)} data-testid="expense-item">
                        <span className="min-w-0">
                          <span className="block text-sm font-bold">{e.category}</span>
                          <span className="block text-xs break-words text-muted">
                            {[toTimeKey(e.spent_at).replace(':', '.'), e.note, item && `↳ ${item.title}`].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                        <span className="shrink-0 text-[13px] font-bold">{formatRupiah(e.amount)}</span>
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
