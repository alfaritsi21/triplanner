/* Format tampilan */
export const CURRENCY = 'IDR'

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 })
export const formatRupiah = (n: number) => rupiah.format(n)

// Untuk kolom date ("2026-12-10"): diformat sebagai UTC supaya tanggalnya tidak bergeser
const tanggal = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export const formatDate = (date: string) => tanggal.format(new Date(date))
