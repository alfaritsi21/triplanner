import type { Category, PlanType } from '../config/categories'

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

export interface PlanItem {
  id: string
  trip_id: string
  day_date: string
  start_time: string | null
  title: string
  type: PlanType
  category: Category
  estimated_cost: number
  currency: string
  maps_url: string | null
  notes: string
  is_done: boolean
  sort_order: number
  created_at: string
}

export type PlanItemInput = Pick<
  PlanItem,
  'day_date' | 'start_time' | 'title' | 'type' | 'category' | 'estimated_cost' | 'maps_url' | 'notes'
>
