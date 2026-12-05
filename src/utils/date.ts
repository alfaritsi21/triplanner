import { TIME_ZONE, TIME_ZONE_OFFSET } from '../config/time'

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

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/* Jam (HH:mm) menurut zona waktu app */
export const toTimeKey = (time: string) => clock.format(new Date(time))

/* timestamptz <-> nilai <input type="datetime-local">, selalu dibaca sebagai zona waktu app (bukan zona perangkat) */
export const toDateTimeInput = (time: string) => `${toDateKey(time)}T${toTimeKey(time)}`
export const fromDateTimeInput = (value: string) => new Date(`${value}:00${TIME_ZONE_OFFSET}`).toISOString()

/* Selisih hari kalender antara dua tanggal YYYY-MM-DD ("X hari lagi") */
export const daysUntil = (date: string, today: string) => Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000)
