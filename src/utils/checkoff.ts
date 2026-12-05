/* Menyelesaikan item rencana: selisih biaya, waktu catat, nominal di baris, dan penyimpanan dua langkah. */
import { toDateKey } from './date'

/* Selisih aktual terhadap estimasi. Kosong kalau tidak ada yang perlu disampaikan. */
export function costDiff(actual: number, estimate: number) {
  if (actual <= 0 || estimate <= 0 || actual === estimate) return undefined
  return { over: actual > estimate, amount: Math.abs(actual - estimate) }
}

/*
 * Waktu pengeluaran bawaan, dalam bentuk <input type="datetime-local"> (WIB). Kosong = sekarang.
 * Hanya item dari hari yang sudah lewat memakai tanggal + jam rencananya (tanpa jam: 12.00),
 * supaya realisasi per hari tetap benar.
 */
export const checkoffWhen = (item: { day_date: string; start_time: string | null }, now = new Date()) =>
  item.day_date < toDateKey(now) ? `${item.day_date}T${item.start_time?.slice(0, 5) ?? '12:00'}` : ''

/*
 * Nominal di baris timeline. linked = pengeluaran yang tertaut ke item itu.
 * amount kosong = selesai tanpa biaya; struck = estimasi yang ditampilkan dicoret.
 */
export function rowAmount(item: { is_done: boolean; estimated_cost: number }, linked: { amount: number }[]): { amount?: number; struck?: number } {
  if (!item.is_done) return { amount: item.estimated_cost }
  if (!linked.length) return {}
  const amount = linked.reduce((sum, e) => sum + e.amount, 0)
  return amount !== item.estimated_cost && item.estimated_cost > 0 ? { amount, struck: item.estimated_cost } : { amount }
}

type Step = () => PromiseLike<{ error: { message: string } | null }>

/*
 * Dua tulisan ke database tanpa transaksi (transaksi butuh fungsi SQL / migration).
 * Kalau salah satu gagal, jalankan pembatal. Hasil kosong = berhasil; undone = pembatalan berhasil.
 * Langkah pertama yang "gagal" juga dibatalkan: bisa saja tersimpan tapi responsnya hilang.
 */
export async function twoSteps(first: Step, second: Step, undo: Step) {
  const failed = (await first()).error ?? (await second()).error
  if (!failed) return undefined
  const { error } = await undo()
  return { message: failed.message, undone: !error }
}

/* UUID v4. Bukan crypto.randomUUID: itu tidak ada di http://IP-lokal (tes di HP lewat --host). */
export const newId = () =>
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16),
  )
