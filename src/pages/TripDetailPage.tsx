import { Link, useParams } from 'react-router'
import PlanDays from '../components/PlanDays'
import { formatDate, formatRupiah } from '../config/format'
import { useTrip } from '../lib/useTrip'

/* Detail trip. Ringkasan budget (tahap 5) menyusul. */
export default function TripDetailPage() {
  const { tripId } = useParams()
  const { trip, error } = useTrip(tripId)

  if (error)
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    )
  if (!trip) return <p>Memuat…</p>

  return (
    <article className="space-y-2" data-testid="trip-detail">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-xl font-bold break-words">{trip.name}</h1>
        <Link to={`/trips/${trip.id}/edit`} className="py-1 text-sm text-emerald-700" data-testid="trip-edit">
          Edit
        </Link>
      </div>
      <p className="text-slate-600">
        {trip.destination && `${trip.destination} · `}
        {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
      </p>
      <p data-testid="trip-budget">Budget {formatRupiah(trip.budget_total)}</p>
      {trip.notes && <p className="whitespace-pre-wrap text-sm">{trip.notes}</p>}
      <div className="pt-4">
        <PlanDays key={trip.id} trip={trip} />
      </div>
    </article>
  )
}
