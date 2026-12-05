import { PLAN_TYPES } from '../config/categories'
import type { PlanItemInput, Trip, WishlistItem } from '../lib/types'
import { tripDays } from './date'

/* Salinan wishlist sebagai item rencana pada tanggal tertentu */
export const toPlanItem = (wish: WishlistItem, day: string): PlanItemInput => ({
  day_date: day,
  start_time: null,
  title: wish.name,
  type: wish.type,
  category: PLAN_TYPES[wish.type].category,
  estimated_cost: wish.estimated_cost,
  maps_url: wish.maps_url,
  notes: wish.notes,
})

/* Trip yang terpilih otomatis: yang sedang berjalan atau terdekat, kalau tidak ada yang paling baru */
export function defaultTrip(trips: Trip[], today: string): Trip | undefined {
  const byStart = [...trips].sort((a, b) => a.start_date.localeCompare(b.start_date))
  return byStart.find((t) => t.end_date >= today) ?? byStart.at(-1)
}

export const defaultDay = (trip: Trip, today: string) =>
  tripDays(trip.start_date, trip.end_date).includes(today) ? today : trip.start_date
