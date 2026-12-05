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
  wishlist_id: string | null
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

export interface Expense {
  id: string
  trip_id: string
  plan_item_id: string | null
  spent_at: string
  amount: number
  currency: string
  category: Category
  note: string
  created_at: string
}

export interface WishlistItem {
  id: string
  name: string
  city: string
  type: PlanType
  estimated_cost: number
  currency: string
  maps_url: string | null
  notes: string
  is_visited: boolean
  created_at: string
}

export type WishlistInput = Pick<WishlistItem, 'name' | 'city' | 'type' | 'estimated_cost' | 'maps_url' | 'notes' | 'is_visited'>
