/* Format tampilan */
export const CURRENCY = 'IDR'

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 })
export const formatRupiah = (n: number) => rupiah.format(n)

// Untuk kolom date ("2026-12-10"): diformat sebagai UTC supaya tanggalnya tidak bergeser
const tanggal = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export const formatDate = (date: string) => tanggal.format(new Date(date))

/* Ringkas: 420000 -> "Rp 420rb", 2150000 -> "Rp 2,1 jt". Selalu dibulatkan ke bawah. */
export function formatShort(n: number) {
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (abs < 1000) return `${sign}Rp ${abs}`
  if (abs < 1_000_000) return `${sign}Rp ${Math.floor(abs / 1000)}rb`
  return `${sign}Rp ${(Math.floor(abs / 100_000) / 10).toLocaleString('id-ID')} jt`
}

const utc = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('id-ID', { ...options, timeZone: 'UTC' })
  return (date: string) => f.format(new Date(date))
}
export const formatDayNumber = utc({ day: 'numeric' })
export const formatMonth = utc({ month: 'short' })
export const formatDayMonth = utc({ day: 'numeric', month: 'short' })
export const formatWeekday = utc({ weekday: 'short', day: 'numeric', month: 'short' }) // "Sab, 13 Des"
export const formatLongDate = utc({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/* "12–14 Des" atau "30 Des – 2 Jan". Tahun ditulis hanya kalau berbeda dari tahun acuan (today). */
export function formatRange(start: string, end: string, today: string) {
  const year = end.slice(0, 4) === today.slice(0, 4) ? '' : ` ${end.slice(0, 4)}`
  if (start === end) return `${formatDayMonth(start)}${year}`
  if (start.slice(0, 7) === end.slice(0, 7)) return `${formatDayNumber(start)}–${formatDayMonth(end)}${year}`
  return `${formatDayMonth(start)} – ${formatDayMonth(end)}${year}`
}
