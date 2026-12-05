import { expect, test } from 'vitest'
import type { PlanItem } from '../lib/types'
import { toDateKey, tripDays } from './date'
import { sortItems, totalEstimate } from './plan'
import { parseMapsUrl } from './url'

test('toDateKey memakai WIB, bukan UTC', () => {
  expect(toDateKey('2026-12-10T16:59:59Z')).toBe('2026-12-10')
  expect(toDateKey('2026-12-10T17:00:00Z')).toBe('2026-12-11') // 00:00 WIB
})

test('tripDays inklusif, lewat pergantian tahun, dan dibatasi', () => {
  expect(tripDays('2026-12-31', '2027-01-02')).toEqual(['2026-12-31', '2027-01-01', '2027-01-02'])
  expect(tripDays('2026-12-10', '2026-12-10')).toEqual(['2026-12-10'])
  expect(tripDays('2026-01-01', '2062-01-01')).toHaveLength(366)
})

test('urutan dan total item rencana', () => {
  const item = (title: string, start_time: string | null, created_at: string) =>
    ({ title, start_time, created_at, sort_order: 0, estimated_cost: 1000 }) as PlanItem
  const items = [item('tanpa jam', null, '1'), item('siang', '12:00:00', '2'), item('pagi', '07:00:00', '3')]
  expect(sortItems(items).map((i) => i.title)).toEqual(['pagi', 'siang', 'tanpa jam'])
  expect(totalEstimate(items)).toBe(3000)
})

test('parseMapsUrl', () => {
  expect(parseMapsUrl('  ')).toBeNull()
  expect(parseMapsUrl('Gudeg Yu Djum https://maps.app.goo.gl/abc')).toBe('https://maps.app.goo.gl/abc')
  expect(parseMapsUrl('maps.app.goo.gl/abc')).toBe('https://maps.app.goo.gl/abc')
  expect(parseMapsUrl('javascript:alert(1)')).toBeUndefined()
  expect(parseMapsUrl('gudeg enak')).toBeUndefined()
})
