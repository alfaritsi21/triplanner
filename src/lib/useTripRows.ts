import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Expense, PlanItem } from './types'

type Tables = { trip_plan_items: PlanItem; trip_expenses: Expense }

/* Baris milik satu trip. reload() dipanggil setelah menyimpan. */
export function useTripRows<T extends keyof Tables>(table: T, tripId: string) {
  const [rows, setRows] = useState<Tables[T][]>()
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('*').eq('trip_id', tripId)
    if (error) return setError(`Gagal memuat data: ${error.message}`)
    setError('')
    setRows(data as Tables[T][])
  }, [table, tripId])

  useEffect(() => {
    reload()
  }, [reload])

  return { rows, setRows, error, reload }
}
