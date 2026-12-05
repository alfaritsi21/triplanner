import { Link } from 'react-router'
import { formatRange, formatRupiah } from '../config/format'
import type { Trip } from '../lib/types'
import { daysUntil } from '../utils/date'

/* Kartu "Trip berikutnya": tampil di beranda saat tidak ada trip yang sedang berjalan */
export default function NextTrip({ trip, estimate, today }: { trip: Trip; estimate?: number; today: string }) {
  const over = estimate !== undefined && trip.budget_total > 0 && estimate > trip.budget_total

  return (
    <section className="space-y-2.5" data-testid="next-trip">
      <h2 className="section-label">Trip berikutnya</h2>
      <Link to={`/trips/${trip.id}`} className="card block" data-testid="trip-item">
        <p className="text-lg font-extrabold break-words">{trip.name}</p>
        <p className="mt-0.5 text-[13px] text-muted">
          <span className="font-bold text-accent" data-testid="next-trip-days">
            {daysUntil(trip.start_date, today)} hari lagi
          </span>
          {' · '}
          {formatRange(trip.start_date, trip.end_date, today)}
        </p>
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
          <div>
            <dt className="text-xs text-muted">Budget</dt>
            <dd className="text-[15px] font-extrabold">{formatRupiah(trip.budget_total)}</dd>
          </div>
          <div className={over ? 'text-amber' : ''}>
            <dt className={`text-xs ${over ? 'font-semibold' : 'text-muted'}`}>{over ? 'Estimasi, lewat budget' : 'Estimasi'}</dt>
            <dd className="text-[15px] font-extrabold">{estimate === undefined ? '…' : formatRupiah(estimate)}</dd>
          </div>
        </dl>
      </Link>
    </section>
  )
}
