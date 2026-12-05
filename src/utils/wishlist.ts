import { PLAN_TYPES } from '../config/categories'
import type { PlanItem, PlanItemInput, Trip, WishlistItem } from '../lib/types'
import { tripDays } from './date'

export type LinkedPlan = Pick<PlanItem, 'wishlist_id' | 'trip_id' | 'day_date' | 'is_done'>
export type WishStatus = 'aktif' | 'direncanakan' | 'dikunjungi'

/*
 * Status tidak disimpan, selalu dihitung: rencana atau trip dihapus = wishlist kembali aktif.
 * Dikunjungi: ditandai manual (is_visited) atau ada rencana tertaut yang selesai.
 */
export function wishStatus(wish: Pick<WishlistItem, 'id' | 'is_visited'>, plans: LinkedPlan[]): WishStatus {
  const linked = plans.filter((p) => p.wishlist_id === wish.id)
  if (wish.is_visited || linked.some((p) => p.is_done)) return 'dikunjungi'
  return linked.length ? 'direncanakan' : 'aktif'
}

export const countActive = (wishes: Pick<WishlistItem, 'id' | 'is_visited'>[], plans: LinkedPlan[]) =>
  wishes.filter((w) => wishStatus(w, plans) === 'aktif').length

/* Rencana yang ditampilkan di label: terdekat mulai hari ini, kalau semua lewat yang paling baru. others = trip lain. */
export function nearestPlan(wishId: string, plans: LinkedPlan[], today: string) {
  const linked = plans.filter((p) => p.wishlist_id === wishId).sort((a, b) => a.day_date.localeCompare(b.day_date))
  const near = linked.find((p) => p.day_date >= today) ?? linked.at(-1)
  return near && { trip_id: near.trip_id, day_date: near.day_date, others: new Set(linked.map((p) => p.trip_id)).size - 1 }
}

/* Salinan wishlist sebagai item rencana pada tanggal tertentu, tertaut ke asalnya */
export const toPlanItem = (wish: WishlistItem, day: string): PlanItemInput & { wishlist_id: string } => ({
  wishlist_id: wish.id,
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
