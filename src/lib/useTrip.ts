import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Trip } from './types'

/* Ambil satu trip untuk halaman detail dan edit */
export function useTrip(id: string | undefined) {
  const [trip, setTrip] = useState<Trip>()
  const [error, setError] = useState('')

  useEffect(() => {
    setTrip(undefined)
    setError('')
    if (!id) return
    let active = true
    supabase
      .from('trip_trips')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) setError(`Gagal memuat trip: ${error.message}`)
        else if (!data) setError('Trip tidak ditemukan.')
        else setTrip(data as Trip)
      })
    return () => {
      active = false
    }
  }, [id])

  return { trip, error }
}
