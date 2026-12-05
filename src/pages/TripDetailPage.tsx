import { Link, useParams } from 'react-router'
import Icon from '../components/Icon'
import PageHeader from '../components/PageHeader'
import TripBody from '../components/TripBody'
import { formatRange } from '../config/format'
import { useTrip } from '../lib/useTrip'

/* Detail trip */
export default function TripDetailPage() {
  const { tripId } = useParams()
  const { trip, error } = useTrip(tripId)

  if (error || !trip)
    return (
      <>
        <PageHeader title="Detail trip" />
        <p role={error ? 'alert' : undefined} className={error ? 'text-sm text-danger' : ''}>
          {error || 'Memuat…'}
        </p>
      </>
    )

  return (
    <article data-testid="trip-detail">
      <PageHeader title={trip.name} subtitle={[trip.destination, formatRange(trip.start_date, trip.end_date, '')].filter(Boolean).join(' · ')}>
        <Link to={`/trips/${trip.id}/edit`} className="icon-btn" aria-label="Edit trip" data-testid="trip-edit">
          <Icon name="edit" />
        </Link>
      </PageHeader>
      {trip.notes && <p className="mb-3.5 text-sm whitespace-pre-wrap text-muted">{trip.notes}</p>}
      <TripBody key={trip.id} trip={trip} />
    </article>
  )
}
