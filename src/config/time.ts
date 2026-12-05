/*
 * Zona waktu app. spent_at disimpan timestamptz (UTC); semua pengelompokan per hari
 * dan "hari ini" WAJIB lewat zona ini, jangan memotong string ISO (itu tanggal UTC).
 */
export const TIME_ZONE = 'Asia/Jakarta'
/* Offset TIME_ZONE untuk membaca input tanggal-jam. WIB tidak punya DST; ubah bersamaan dengan TIME_ZONE. */
export const TIME_ZONE_OFFSET = '+07:00'
