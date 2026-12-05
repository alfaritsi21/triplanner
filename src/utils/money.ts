/*
 * Teks input menjadi integer rupiah. "Rp 25.000,00" -> 25000.
 * Dibatasi 12 digit supaya tetap angka aman di JavaScript.
 */
export function parseRupiah(text: string): number {
  const digits = text.replace(/,\d{0,2}$/, '').replace(/\D/g, '')
  return Number(digits.slice(0, 12))
}
