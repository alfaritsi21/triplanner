/*
 * Rapikan link Maps. Hasil: URL http(s), null kalau kosong, undefined kalau tidak valid.
 * Teks "bagikan" dari Google Maps sering berisi nama tempat + link, jadi link-nya diambil.
 */
export function parseMapsUrl(text: string): string | null | undefined {
  const value = text.trim()
  if (!value) return null
  const found = value.match(/https?:\/\/\S+/i)
  if (found) return found[0]
  // tanpa skema: hanya terima yang berbentuk domain, supaya "javascript:..." tertolak
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value) ? `https://${value}` : undefined
}
