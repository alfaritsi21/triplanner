import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Expense, PlanItem, WishlistItem } from './types'

/*
 * Ambil semua baris (hanya baca). Supabase memotong hasil di batas "max rows" (bawaan 1000),
 * jadi diambil per halaman supaya total tidak diam-diam kurang.
 */
export async function fetchAll<T>(table: string, columns: string): Promise<T[]> {
  const all: T[] = []
  for (;;) {
    const { data, error, count } = await supabase
      .from(table)
      .select(columns, { count: 'exact' })
      .order('id')
      .range(all.length, all.length + 999)
    if (error) throw error
    all.push(...(data as T[]))
    if (!data.length || all.length >= (count ?? 0)) return all
  }
}

type HomeData = {
  items: Pick<PlanItem, 'trip_id' | 'day_date' | 'estimated_cost' | 'wishlist_id' | 'is_done'>[]
  expenses: Pick<Expense, 'trip_id' | 'amount' | 'spent_at'>[]
  wishlist: Pick<WishlistItem, 'id' | 'is_visited'>[]
}

/* Angka ringkasan beranda untuk semua trip */
export function useHomeData() {
  const [data, setData] = useState<HomeData>()
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      const [items, expenses, wishlist] = await Promise.all([
        fetchAll<HomeData['items'][number]>('trip_plan_items', 'trip_id, day_date, estimated_cost, wishlist_id, is_done'),
        fetchAll<HomeData['expenses'][number]>('trip_expenses', 'trip_id, amount, spent_at'),
        fetchAll<HomeData['wishlist'][number]>('trip_wishlist', 'id, is_visited'),
      ])
      setData({ items, expenses, wishlist })
      setError('')
    } catch (e) {
      setError(`Gagal memuat ringkasan: ${(e as { message: string }).message}`)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, error, reload }
}
