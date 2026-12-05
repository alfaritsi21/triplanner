import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { PlanItem } from './types'

/* Item rencana milik satu trip. reload() dipanggil setelah menyimpan. */
export function usePlanItems(tripId: string) {
  const [items, setItems] = useState<PlanItem[]>()
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('trip_plan_items').select('*').eq('trip_id', tripId)
    if (error) return setError(`Gagal memuat rencana: ${error.message}`)
    setError('')
    setItems(data as PlanItem[])
  }, [tripId])

  useEffect(() => {
    reload()
  }, [reload])

  return { items, setItems, error, reload }
}
