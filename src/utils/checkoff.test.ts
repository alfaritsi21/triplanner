import { describe, expect, it } from 'vitest'
import { checkoffWhen, costDiff, newId, rowAmount, twoSteps } from './checkoff'
import { fromDateTimeInput, toDateKey } from './date'

describe('costDiff', () => {
  it('lebih mahal dan lebih hemat', () => {
    expect(costDiff(50_000, 45_000)).toEqual({ over: true, amount: 5_000 })
    expect(costDiff(40_000, 45_000)).toEqual({ over: false, amount: 5_000 })
  })
  it('tidak ada selisih: sama, belum diisi, atau tanpa estimasi', () => {
    expect(costDiff(45_000, 45_000)).toBeUndefined()
    expect(costDiff(0, 45_000)).toBeUndefined()
    expect(costDiff(10_000, 0)).toBeUndefined()
  })
})

describe('rowAmount', () => {
  const item = { is_done: true, estimated_cost: 45_000 }
  it('belum selesai: estimasi, walau sudah ada pengeluaran', () => {
    expect(rowAmount({ ...item, is_done: false }, [{ amount: 10_000 }])).toEqual({ amount: 45_000 })
  })
  it('selesai: aktual (dijumlah), estimasi dicoret kalau beda', () => {
    expect(rowAmount(item, [{ amount: 30_000 }, { amount: 20_000 }])).toEqual({ amount: 50_000, struck: 45_000 })
    expect(rowAmount(item, [{ amount: 45_000 }])).toEqual({ amount: 45_000 })
    expect(rowAmount({ ...item, estimated_cost: 0 }, [{ amount: 5_000 }])).toEqual({ amount: 5_000 })
  })
  it('selesai tanpa pengeluaran: tanpa biaya', () => {
    expect(rowAmount(item, [])).toEqual({})
  })
})

describe('checkoffWhen', () => {
  const item = { day_date: '2026-12-17', start_time: '13:00:00' }
  const noon = new Date('2026-12-18T05:00:00Z') // 18 Des 12.00 WIB

  it('hari lalu: tanggal dan jam item', () => {
    expect(checkoffWhen(item, noon)).toBe('2026-12-17T13:00')
  })
  it('hari lalu tanpa jam: 12.00', () => {
    expect(checkoffWhen({ ...item, start_time: null }, noon)).toBe('2026-12-17T12:00')
  })
  it('hari ini atau masa depan: kosong (= sekarang)', () => {
    expect(checkoffWhen({ ...item, day_date: '2026-12-18' }, noon)).toBe('')
    expect(checkoffWhen({ ...item, day_date: '2026-12-20' }, noon)).toBe('')
  })
  it('"hari ini" mengikuti tengah malam WIB, bukan UTC', () => {
    expect(checkoffWhen(item, new Date('2026-12-17T16:59:00Z'))).toBe('') // 23.59 WIB, masih 17 Des
    expect(checkoffWhen(item, new Date('2026-12-17T17:00:00Z'))).toBe('2026-12-17T13:00') // 00.00 WIB, sudah 18 Des
  })
  it('jam dini hari tetap dikelompokkan di tanggal item walau tanggal UTC-nya sehari sebelumnya', () => {
    const spentAt = fromDateTimeInput(checkoffWhen({ ...item, start_time: '00:15:00' }, noon))
    expect(spentAt).toBe('2026-12-16T17:15:00.000Z')
    expect(toDateKey(spentAt)).toBe('2026-12-17')
  })
})

describe('twoSteps', () => {
  const run = async (fail: string[]) => {
    const calls: string[] = []
    const step = (name: string) => async () => {
      calls.push(name)
      return { error: fail.includes(name) ? { message: `${name} gagal` } : null }
    }
    return { result: await twoSteps(step('satu'), step('dua'), step('batal')), calls }
  }
  it('keduanya berhasil: tidak ada pembatalan', async () => {
    expect(await run([])).toEqual({ result: undefined, calls: ['satu', 'dua'] })
  })
  it('langkah pertama gagal: kedua tidak jalan, tetap dibatalkan (respons bisa hilang di jalan)', async () => {
    expect(await run(['satu'])).toEqual({ result: { message: 'satu gagal', undone: true }, calls: ['satu', 'batal'] })
  })
  it('langkah kedua gagal: dibatalkan', async () => {
    expect((await run(['dua'])).result).toEqual({ message: 'dua gagal', undone: true })
  })
  it('pembatalan ikut gagal: dilaporkan', async () => {
    expect((await run(['dua', 'batal'])).result).toEqual({ message: 'dua gagal', undone: false })
  })
})

describe('newId', () => {
  it('berbentuk UUID v4 dan tidak berulang', () => {
    expect(newId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(newId()).not.toBe(newId())
  })
})
