import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { STATUS_LABEL } from '../components/BudgetSummary'
import Icon from '../components/Icon'
import Logo from '../components/Logo'
import LogoutButton from '../components/LogoutButton'
import QuickExpense from '../components/QuickExpense'
import { WARNING_THRESHOLD } from '../config/budget'
import { formatDayNumber, formatLongDate, formatMonth, formatRange, formatRupiah, formatShort } from '../config/format'
import { supabase } from '../lib/supabase'
import type { Trip } from '../lib/types'
import { useHomeData } from '../lib/useHomeData'
import { budgetSummary, countInCity, finishBadge, totalSpent } from '../utils/budget'
import { toDateKey, tripDays } from '../utils/date'

/* Beranda: trip berjalan, ringkasan hari ini, trip akan datang, dan trip selesai */
export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>()
  const [error, setError] = useState('')
  const home = useHomeData()

  useEffect(() => {
    supabase
      .from('trip_trips')
      .select('*')
      .order('start_date', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(`Gagal memuat daftar trip: ${error.message}`)
        else setTrips(data as Trip[])
      })
  }, [])

  const today = toDateKey()
  const running = trips?.filter((t) => t.start_date <= today && today <= t.end_date) ?? []
  const upcoming = trips?.filter((t) => t.start_date > today).reverse() ?? [] // terdekat dulu
  const finished = trips?.filter((t) => t.end_date < today) ?? []
  const current = running[0]

  // undefined selama ringkasan belum termuat, supaya tidak tampil angka 0 yang menyesatkan
  const spentOf = (id: string) => home.data && totalSpent(home.data.expenses.filter((e) => e.trip_id === id))
  const itemsOf = (id: string) => home.data?.items.filter((i) => i.trip_id === id)

  const currentSpent = current && spentOf(current.id)
  const todaySpent = totalSpent(home.data?.expenses.filter((e) => e.trip_id === current?.id && toDateKey(e.spent_at) === today) ?? [])
  const todayPlan = home.data?.items.reduce((sum, i) => (i.trip_id === current?.id && i.day_date === today ? sum + i.estimated_cost : sum), 0) ?? 0

  const row = 'flex items-center gap-3 px-4 py-3.5'
  const list = 'card divide-y divide-line overflow-hidden p-0'

  return (
    <div className={`space-y-3.5 ${current ? 'has-fab' : ''}`}>
      <header className="flex items-center gap-3 pt-5">
        <Logo />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-extrabold">Triplanner</h1>
          <p className="text-[13px] text-muted">{formatLongDate(today)}</p>
        </div>
        <Link to="/wishlist" className="icon-btn text-brand" aria-label="Wishlist" data-testid="nav-wishlist">
          <Icon name="heart" />
        </Link>
        <LogoutButton />
      </header>

      {(error || home.error) && (
        <p role="alert" className="text-sm text-danger">
          {error || home.error}
        </p>
      )}
      {!trips && !error && <p>Memuat…</p>}
      {current && (
        <QuickExpense
          trip={current}
          remaining={current.budget_total > 0 && currentSpent !== undefined ? current.budget_total - currentSpent : undefined}
          onSaved={home.reload}
        />
      )}

      <div className="space-y-3.5" data-testid="trip-list">
        {running.length > 0 && <h2 className="section-label">Sedang berjalan</h2>}
        {running.map((t) => {
          const days = tripDays(t.start_date, t.end_date)
          const spent = spentOf(t.id)
          const { status, remaining, percent } = budgetSummary(t.budget_total, spent ?? 0, WARNING_THRESHOLD)
          return (
            <Link key={t.id} to={`/trips/${t.id}`} className="hero block" data-status={spent === undefined ? undefined : status} data-testid="trip-item">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[17px] font-extrabold break-words">{t.name}</p>
                  <p className="mt-0.5 text-[13px] font-semibold">
                    Hari ke-{days.indexOf(today) + 1} dari {days.length} · {formatRange(t.start_date, t.end_date, today)}
                  </p>
                </div>
                {spent !== undefined && <span className="hero-pill">{STATUS_LABEL[status]}</span>}
              </div>
              <p className="mt-3.5 text-xs font-semibold">{status === 'belum-diisi' ? 'Realisasi' : 'Sisa budget'}</p>
              <p className="text-3xl leading-tight font-extrabold">{spent === undefined ? '…' : formatRupiah(status === 'belum-diisi' ? spent : remaining)}</p>
              {spent !== undefined && status !== 'belum-diisi' && (
                <div className="mt-2.5 flex items-center gap-2.5">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/30">
                    <div className="h-full rounded-full bg-white" style={{ width: `${Math.min(percent, 100)}%` }} />
                  </div>
                  <span className="text-[13px] font-extrabold">{percent}%</span>
                </div>
              )}
            </Link>
          )
        })}

        {home.data && (
          <div className="grid auto-cols-fr grid-flow-col gap-2.5">
            {current && (
              <div className="min-w-0 rounded-tile bg-mint-tile p-3.5 text-mint-ink shadow-mint" data-testid="tile-today">
                <p className="text-xs font-bold">Pengeluaran hari ini</p>
                <p className="mt-1 text-lg font-extrabold text-mint-strong">{formatRupiah(todaySpent)}</p>
                <p className="mt-0.5 text-xs">dari rencana {formatShort(todayPlan)}</p>
              </div>
            )}
            <Link to="/wishlist" className="min-w-0 rounded-tile bg-pink-tile p-3.5 text-pink-ink shadow-pink" data-testid="tile-wishlist">
              <p className="text-xs font-bold">Wishlist</p>
              <p className="mt-1 text-lg font-extrabold text-pink-strong">{home.data.wishlist.length} tempat</p>
              {current?.destination && (
                <p className="mt-0.5 truncate text-xs">
                  {countInCity(home.data.wishlist, current.destination)} di {current.destination}
                </p>
              )}
            </Link>
          </div>
        )}

        {trips && (
          <div className="flex items-center justify-between gap-3 pt-1">
            <h2 className="section-label">{upcoming.length > 0 && 'Akan datang'}</h2>
            <Link to="/trips/new" className="btn-pill" data-testid="trip-new">
              + Trip baru
            </Link>
          </div>
        )}
        {trips?.length === 0 && <p className="text-muted">Belum ada trip.</p>}

        {upcoming.length > 0 && (
          <ul className={list}>
            {upcoming.map((t, index) => {
              const items = itemsOf(t.id)
              const estimate = items?.reduce((sum, i) => sum + i.estimated_cost, 0)
              const over = estimate !== undefined && t.budget_total > 0 && estimate > t.budget_total
              const length = tripDays(t.start_date, t.end_date).length
              return (
                <li key={t.id}>
                  <Link to={`/trips/${t.id}`} className={row} data-testid="trip-item">
                    <span className={`flex h-13 w-12 shrink-0 flex-col items-center justify-center rounded-ctl ${index % 2 ? 'bg-violet-tile text-violet-ink' : 'bg-sky-tile text-sky-ink'}`}>
                      <span className="text-[17px] leading-none font-extrabold">{formatDayNumber(t.start_date)}</span>
                      <span className="text-[11px] font-bold">{formatMonth(t.start_date)}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-bold break-words">{t.name}</span>
                      <span className="block text-xs text-muted">
                        {[formatRange(t.start_date, t.end_date, today), length === 1 && '1 hari', items && `${items.length} rencana`].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-sm font-extrabold">{formatRupiah(t.budget_total)}</span>
                      {Boolean(estimate) && estimate !== undefined && (
                        <span className={`block text-xs ${over ? 'font-semibold text-amber' : 'text-muted'}`}>
                          {over ? `est. lewat ${formatShort(estimate - t.budget_total)}` : `est. ${formatShort(estimate)}`}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}

        {finished.length > 0 && (
          <>
            <h2 className="section-label pt-1">Selesai</h2>
            <ul className={list}>
              {finished.map((t) => {
                const spent = spentOf(t.id)
                const badge = spent === undefined ? undefined : finishBadge(t.budget_total, spent)
                return (
                  <li key={t.id}>
                    <Link to={`/trips/${t.id}`} className={row} data-testid="trip-item">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-bold break-words">{t.name}</span>
                        <span className="block text-xs text-muted">
                          {formatRange(t.start_date, t.end_date, today)}
                          {spent !== undefined && ` · habis ${formatShort(spent)}`}
                          {spent !== undefined && t.budget_total > 0 && ` dari ${formatShort(t.budget_total)}`}
                        </span>
                      </span>
                      {badge && (
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${badge.over ? 'bg-pink-tile text-danger' : 'bg-mint-tile text-mint-ink'}`}>
                          {badge.label}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
