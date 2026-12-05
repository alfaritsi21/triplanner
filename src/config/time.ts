/*
 * Zona waktu app. spent_at disimpan timestamptz (UTC); semua pengelompokan per hari
 * dan "hari ini" WAJIB lewat zona ini, jangan memotong string ISO (itu tanggal UTC).
 */
export const TIME_ZONE = 'Asia/Jakarta'
