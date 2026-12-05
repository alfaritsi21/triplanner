import { expect, test } from 'vitest'
import { budgetSummary, spentByCategory, spentByDay, totalSpent } from './budget'
import { fromDateTimeInput, toDateTimeInput } from './date'

test('status dan sisa budget di tiap batas', () => {
  const at = (spent: number) => budgetSummary(1_000_000, spent, 0.8)
  expect(at(0)).toEqual({ status: 'aman', remaining: 1_000_000, percent: 0 })
  expect(at(799_999)).toMatchObject({ status: 'aman', percent: 79 })
  expect(at(800_000)).toMatchObject({ status: 'warning', percent: 80 })
  expect(at(1_000_000)).toMatchObject({ status: 'warning', remaining: 0, percent: 100 })
  expect(at(1_000_001)).toMatchObject({ status: 'over', remaining: -1 })
  expect(budgetSummary(0, 5000, 0.8)).toMatchObject({ status: 'belum-diisi', percent: 0 })
})

test('per hari (WIB) dan per kategori', () => {
  const expenses = [
    { amount: 10_000, category: 'Makan', spent_at: '2026-12-10T16:59:00+00:00' }, // 23:59 WIB tgl 10
    { amount: 20_000, category: 'Transport', spent_at: '2026-12-10T17:00:00+00:00' }, // 00:00 WIB tgl 11
    { amount: 5_000, category: 'Makan', spent_at: '2026-12-11T01:00:00+00:00' },
  ]
  expect(totalSpent(expenses)).toBe(35_000)
  expect(spentByDay(expenses)).toEqual({ '2026-12-10': 10_000, '2026-12-11': 25_000 })
  expect(spentByCategory(expenses)).toEqual([
    { category: 'Transport', amount: 20_000 },
    { category: 'Makan', amount: 15_000 },
  ])
})

test('input tanggal-jam dibaca sebagai WIB', () => {
  expect(fromDateTimeInput('2026-12-11T00:30')).toBe('2026-12-10T17:30:00.000Z')
  expect(toDateTimeInput('2026-12-10T17:30:00+00:00')).toBe('2026-12-11T00:30')
})
