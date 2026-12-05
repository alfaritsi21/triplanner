import { WARNING_THRESHOLD } from '../config/budget'
import { formatRupiah } from '../config/format'
import { budgetHint, budgetSummary } from '../utils/budget'

export const STATUS_LABEL = { 'belum-diisi': 'Belum diisi', aman: 'Aman', warning: 'Hampir habis', over: 'Lewat budget' } as const

/* Hero sisa budget. Warna mengikuti data-status; status juga ditulis, tidak hanya lewat warna. */
export default function BudgetSummary({ budget, estimate, spent, days }: { budget: number; estimate: number; spent: number; days: number }) {
  const { status, remaining, percent } = budgetSummary(budget, spent, WARNING_THRESHOLD)
  const stat = (label: string, value: number, testId: string) => (
    <div>
      <dt className="text-[11px] font-semibold">{label}</dt>
      <dd className="mt-0.5 text-[13px] font-extrabold whitespace-nowrap" data-testid={testId}>
        {formatRupiah(value)}
      </dd>
    </div>
  )

  return (
    <section className="hero" data-testid="budget-summary" data-status={status}>
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-bold">Sisa budget</span>
        <span className="hero-pill">{STATUS_LABEL[status]}</span>
      </div>
      {status !== 'belum-diisi' && (
        <p className="mt-2 text-[clamp(28px,10vw,38px)] leading-tight font-extrabold tracking-tight" data-testid="summary-remaining">
          {formatRupiah(remaining)}
        </p>
      )}
      <p role="status" className="mt-1.5 text-[13px] font-semibold" data-testid="budget-status">
        {budgetHint(budget, spent, WARNING_THRESHOLD, days)}
      </p>

      {status !== 'belum-diisi' && (
        <div className="mt-3.5 flex items-center gap-2.5">
          <div
            role="progressbar"
            aria-label="Budget terpakai"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(percent, 100)}
            aria-valuetext={`${percent}% terpakai`}
            className="h-2 flex-1 overflow-hidden rounded-full bg-white/30"
          >
            <div className="h-full rounded-full bg-white" style={{ width: `${Math.min(percent, 100)}%` }} />
          </div>
          <span className="text-[13px] font-extrabold">{percent}%</span>
        </div>
      )}

      <dl className="mt-3.5 flex flex-wrap justify-between gap-x-2 gap-y-2 rounded-2xl bg-black/15 px-3.5 py-3">
        {stat('Budget', budget, 'trip-budget')}
        {stat('Estimasi', estimate, 'summary-estimate')}
        {stat('Realisasi', spent, 'summary-spent')}
      </dl>
    </section>
  )
}
