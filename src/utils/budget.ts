/* Hitungan budget. Semua pure function; nominal integer rupiah. */
import { formatShort } from '../config/format'
import { toDateKey, tripDays } from './date'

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

/* Sisa hari trip termasuk hari ini. Belum mulai: seluruh hari trip. Sudah selesai: 0. */
export const daysLeft = (start: string, end: string, today: string) => tripDays(start, end).filter((d) => d >= today).length

/* Kalimat di bawah angka sisa budget */
export function budgetHint(budget: number, spent: number, threshold: number, days: number): string {
  const { status, remaining, percent } = budgetSummary(budget, spent, threshold)
  if (status === 'belum-diisi') return 'Budget belum diisi.'
  if (status === 'over') return `Sudah lewat ${formatShort(-remaining)} dari budget trip.`
  if (status === 'aman') return `Masih longgar, terpakai ${percent}% dari budget.`
  if (days === 0) return `Trip sudah selesai, terpakai ${percent}% dari budget.`
  return `Sisa ±${formatShort(Math.floor(remaining / days))} per hari untuk ${days} hari lagi.`
}

/* Badge trip selesai. Hemat dibulatkan ke bawah, lewat ke atas (lewat sedikit tidak tampil 0%). */
export function finishBadge(budget: number, spent: number) {
  if (budget <= 0) return undefined
  return spent <= budget
    ? { over: false, label: `Hemat ${Math.floor(((budget - spent) * 100) / budget)}%` }
    : { over: true, label: `Lewat ${Math.ceil(((spent - budget) * 100) / budget)}%` }
}

/* Sisa budget setelah nominal ini disimpan. previous = nominal lama saat mengedit. */
export const remainingAfter = (remaining: number, amount: number, previous = 0) => remaining + previous - amount

/* Jumlah wishlist yang kotanya disebut di tujuan trip */
export function countInCity(wishlist: { city: string }[], destination: string) {
  const target = destination.trim().toLowerCase()
  return wishlist.filter(({ city }) => city.trim() && target.includes(city.trim().toLowerCase())).length
}
