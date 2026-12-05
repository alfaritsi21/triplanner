import { expect, test } from 'vitest'
import type { Trip, WishlistItem } from '../lib/types'
import { defaultDay, defaultTrip, toPlanItem } from './wishlist'

const trip = (id: string, start_date: string, end_date: string) => ({ id, start_date, end_date }) as Trip

test('salinan wishlist ke item rencana', () => {
  const wish = { id: 'w1', name: 'Sate Klatak', city: 'Bantul', type: 'kuliner', estimated_cost: 40000, maps_url: null, notes: 'malam', is_visited: false } as WishlistItem
  expect(toPlanItem(wish, '2026-12-11')).toEqual({
    day_date: '2026-12-11',
    start_time: null,
    title: 'Sate Klatak',
    type: 'kuliner',
    category: 'Makan',
    estimated_cost: 40000,
    maps_url: null,
    notes: 'malam',
  })
})

test('trip dan tanggal bawaan', () => {
  const lama = trip('lama', '2026-01-01', '2026-01-02')
  const berjalan = trip('berjalan', '2026-12-10', '2026-12-12')
  const nanti = trip('nanti', '2027-03-01', '2027-03-02')
  expect(defaultTrip([nanti, berjalan, lama], '2026-12-11')?.id).toBe('berjalan')
  expect(defaultTrip([nanti, lama], '2026-12-11')?.id).toBe('nanti')
  expect(defaultTrip([lama], '2026-12-11')?.id).toBe('lama')
  expect(defaultTrip([], '2026-12-11')).toBeUndefined()
  expect(defaultDay(berjalan, '2026-12-11')).toBe('2026-12-11')
  expect(defaultDay(nanti, '2026-12-11')).toBe('2027-03-01')
})
