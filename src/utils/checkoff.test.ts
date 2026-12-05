import { describe, expect, it } from 'vitest'
import { costDiff, newId, rowAmount, twoSteps } from './checkoff'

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
