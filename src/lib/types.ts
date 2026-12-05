/* Bentuk baris tabel, mengikuti supabase/migrations */
export interface Trip {
  id: string
  user_id: string
  name: string
  destination: string
  start_date: string
  end_date: string
  budget_total: number
  currency: string
  notes: string
  created_at: string
  updated_at: string
}

export type TripInput = Pick<Trip, 'name' | 'destination' | 'start_date' | 'end_date' | 'budget_total' | 'notes'>
