import { expect, test } from 'vitest'
import type { Trip, WishlistItem } from '../lib/types'
import { countActive, defaultDay, defaultTrip, nearestPlan, toPlanItem, wishStatus } from './wishlist'

const trip = (id: string, start_date: string, end_date: string) => ({ id, start_date, end_date }) as Trip

test('salinan wishlist ke item rencana', () => {
  const wish = { id: 'w1', name: 'Sate Klatak', city: 'Bantul', type: 'kuliner', estimated_cost: 40000, maps_url: null, notes: 'malam', is_visited: false } as WishlistItem
  expect(toPlanItem(wish, '2026-12-11')).toEqual({
    wishlist_id: 'w1',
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

const link = (wishlist_id: string | null, trip_id: string, day_date: string, is_done = false) => ({ wishlist_id, trip_id, day_date, is_done })
const w = (id: string, is_visited = false) => ({ id, is_visited })

test('status wishlist dihitung dari rencana tertaut', () => {
  const plans = [link('w1', 't1', '2026-12-17'), link('w2', 't1', '2026-12-17'), link('w2', 't2', '2027-01-02', true), link(null, 't1', '2026-12-17', true)]
  expect(wishStatus(w('w1'), plans)).toBe('direncanakan')
  expect(wishStatus(w('w2'), plans)).toBe('dikunjungi') // salah satu rencananya selesai
  expect(wishStatus(w('w3'), plans)).toBe('aktif') // rencana tanpa tautan tidak dihitung
  expect(wishStatus(w('w3', true), plans)).toBe('dikunjungi') // tanda manual
  expect(wishStatus(w('w1'), [])).toBe('aktif') // rencana/trip dihapus: kembali aktif
})

test('badge hanya menghitung yang aktif', () => {
  const plans = [link('w1', 't1', '2026-12-17'), link('w2', 't1', '2026-12-17', true)]
  expect(countActive([w('w1'), w('w2'), w('w3'), w('w4', true), w('w5')], plans)).toBe(2)
  expect(countActive([], plans)).toBe(0)
})

test('label trip: rencana terdekat dari hari ini, plus jumlah trip lain', () => {
  const plans = [link('w1', 'lama', '2026-11-01'), link('w1', 'nanti', '2027-03-01'), link('w1', 'dekat', '2026-12-17'), link('w1', 'dekat', '2026-12-18'), link('w2', 'x', '2026-12-01')]
  expect(nearestPlan('w1', plans, '2026-12-05')).toEqual({ trip_id: 'dekat', day_date: '2026-12-17', others: 2 })
  // hari ini terhitung "akan datang"
  expect(nearestPlan('w1', plans, '2026-12-17')).toMatchObject({ day_date: '2026-12-17' })
  // semua sudah lewat: yang paling baru
  expect(nearestPlan('w1', plans, '2028-01-01')).toMatchObject({ trip_id: 'nanti', others: 2 })
  // dua rencana di trip yang sama bukan "lainnya"
  expect(nearestPlan('w1', plans.slice(2, 4), '2026-12-05')).toMatchObject({ others: 0 })
  expect(nearestPlan('w9', plans, '2026-12-05')).toBeUndefined()
})
