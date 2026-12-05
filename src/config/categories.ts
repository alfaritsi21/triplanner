/* Kategori pengeluaran / rencana. Disimpan di database sebagai teks yang sama persis. */
export const CATEGORIES = ['Makan', 'Transport', 'Tiket/Masuk', 'Penginapan', 'Oleh-oleh', 'Lain-lain'] as const
export type Category = (typeof CATEGORIES)[number]

/* Jenis item rencana, beserta kategori yang otomatis terpilih */
export const PLAN_TYPES = {
  kuliner: { label: 'Kuliner', category: 'Makan' },
  tempat: { label: 'Tempat', category: 'Tiket/Masuk' },
  aktivitas: { label: 'Aktivitas', category: 'Lain-lain' },
} as const satisfies Record<string, { label: string; category: Category }>
export type PlanType = keyof typeof PLAN_TYPES
