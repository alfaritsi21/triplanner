import { expect, test } from 'vitest'
import { parseRupiah } from './money'

test('parseRupiah', () => {
  expect(parseRupiah('')).toBe(0)
  expect(parseRupiah('25000')).toBe(25000)
  expect(parseRupiah('25.000')).toBe(25000)
  expect(parseRupiah('Rp 1.250.000,00')).toBe(1250000)
  expect(parseRupiah('-500')).toBe(500)
  expect(parseRupiah('9'.repeat(20))).toBe(999999999999)
})
