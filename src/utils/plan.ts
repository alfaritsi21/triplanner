import type { PlanItem } from '../lib/types'

/* Urut jam (tanpa jam di bawah), lalu sort_order, lalu urutan input */
export const sortItems = (items: PlanItem[]) =>
  [...items].sort(
    (a, b) =>
      (a.start_time ?? '99').localeCompare(b.start_time ?? '99') ||
      a.sort_order - b.sort_order ||
      a.created_at.localeCompare(b.created_at),
  )

export const totalEstimate = (items: PlanItem[]) => items.reduce((sum, i) => sum + i.estimated_cost, 0)
