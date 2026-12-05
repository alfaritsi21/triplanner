import { TIME_ZONE } from '../config/time'

// Locale en-CA menghasilkan format YYYY-MM-DD
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

/* Tanggal (YYYY-MM-DD) menurut zona waktu app, untuk "hari ini" dan pengelompokan spent_at */
export const toDateKey = (time: Date | string = new Date()) => dayKey.format(new Date(time))

/*
 * Semua tanggal dari start sampai end (inklusif), keduanya YYYY-MM-DD.
 * shortcut: dibatasi 366 hari supaya salah ketik tahun tidak membekukan halaman; naikkan kalau ada trip lebih panjang.
 */
export function tripDays(start: string, end: string): string[] {
  const days: string[] = []
  for (const d = new Date(start); days.length < 366; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10) // aman: d selalu tengah malam UTC dari kolom date
    if (key > end) break
    days.push(key)
  }
  return days
}
