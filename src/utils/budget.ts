/* Hitungan budget. Semua pure function; nominal integer rupiah. */
import { toDateKey } from './date'

type Spent = { amount: number; spent_at: string; category: string }

export type BudgetStatus = 'belum-diisi' | 'aman' | 'warning' | 'over'

export const totalSpent = (expenses: Pick<Spent, 'amount'>[]) => expenses.reduce((sum, e) => sum + e.amount, 0)

export function budgetSummary(budget: number, spent: number, threshold: number) {
  const status: BudgetStatus =
    budget <= 0 ? 'belum-diisi' : spent > budget ? 'over' : spent >= budget * threshold ? 'warning' : 'aman'
  return {
    status,
    remaining: budget - spent,
    // dibulatkan ke bawah: 100% baru tampil kalau benar-benar tercapai
    percent: budget > 0 ? Math.floor((spent * 100) / budget) : 0,
  }
}

/* Realisasi per tanggal (WIB) */
export function spentByDay(expenses: Spent[]): Record<string, number> {
  const result: Record<string, number> = {}
  for (const e of expenses) {
    const day = toDateKey(e.spent_at)
    result[day] = (result[day] ?? 0) + e.amount
  }
  return result
}

/* Realisasi per kategori, terbesar dulu */
export function spentByCategory(expenses: Spent[]) {
  const result: Record<string, number> = {}
  for (const e of expenses) result[e.category] = (result[e.category] ?? 0) + e.amount
  return Object.entries(result)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
}
