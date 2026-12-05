import { expect, test } from 'vitest'
import { formatRange, formatShort } from '../config/format'
import { daysUntil, toDateKey } from './date'
import { budgetHint, daysLeft, finishBadge, remainingAfter } from './budget'

test('formatShort dibulatkan ke bawah', () => {
  expect([0, 500, 420_000, 127_500, 999_999, 1_000_000, 2_150_000, -35_000].map(formatShort)).toEqual([
    'Rp 0', 'Rp 500', 'Rp 420rb', 'Rp 127rb', 'Rp 999rb', 'Rp 1 jt', 'Rp 2,1 jt', '-Rp 35rb',
  ])
})

test('formatRange', () => {
  expect(formatRange('2026-12-12', '2026-12-14', '2026-12-13')).toBe('12–14 Des')
  expect(formatRange('2026-12-12', '2026-12-12', '2026-12-13')).toBe('12 Des')
  expect(formatRange('2026-12-30', '2027-01-02', '2026-12-13')).toBe('30 Des – 2 Jan 2027')
})

test('sisa hari: sebelum, selama, dan sesudah trip', () => {
  expect(daysLeft('2026-12-12', '2026-12-14', '2026-12-01')).toBe(3)
  expect(daysLeft('2026-12-12', '2026-12-14', '2026-12-13')).toBe(2)
  expect(daysLeft('2026-12-12', '2026-12-14', '2026-12-14')).toBe(1)
  expect(daysLeft('2026-12-12', '2026-12-14', '2026-12-15')).toBe(0)
})

test('hint per status', () => {
  const hint = (spent: number, days = 2) => budgetHint(1_500_000, spent, 0.8, days)
  expect(hint(675_000)).toBe('Masih longgar, terpakai 45% dari budget.')
  expect(hint(1_245_000)).toBe('Sisa ±Rp 127rb per hari untuk 2 hari lagi.')
  expect(hint(1_245_000, 0)).toBe('Trip sudah selesai, terpakai 83% dari budget.')
  expect(hint(1_640_000)).toBe('Sudah lewat Rp 140rb dari budget trip.')
  expect(budgetHint(0, 5000, 0.8, 2)).toBe('Budget belum diisi.')
})

test('badge selesai dan sisa setelah catat', () => {
  expect(finishBadge(1_000_000, 860_000)).toEqual({ over: false, label: 'Hemat 14%' })
  expect(finishBadge(1_000_000, 1_000_000)).toEqual({ over: false, label: 'Hemat 0%' })
  expect(finishBadge(1_000_000, 1_000_001)).toEqual({ over: true, label: 'Lewat 1%' })
  expect(finishBadge(0, 5000)).toBeUndefined()
  expect(remainingAfter(255_000, 35_000)).toBe(220_000)
  expect(remainingAfter(255_000, 300_000)).toBe(-45_000)
  expect(remainingAfter(255_000, 50_000, 35_000)).toBe(240_000) // edit 35rb menjadi 50rb
})

test('hari menuju trip, "hari ini" menurut WIB', () => {
  expect(daysUntil('2026-12-27', '2026-12-05')).toBe(22)
  expect(daysUntil('2027-01-01', '2026-12-31')).toBe(1)
  // 4 Des 17.30 UTC sudah 5 Des di WIB
  expect(daysUntil('2026-12-06', toDateKey('2026-12-04T17:30:00Z'))).toBe(1)
  expect(daysUntil('2026-12-06', toDateKey('2026-12-04T16:30:00Z'))).toBe(2)
})
