import { WARNING_THRESHOLD } from '../config/budget'
import { formatRupiah } from '../config/format'
import { budgetSummary } from '../utils/budget'

const tone = {
  'belum-diisi': { bar: 'bg-slate-400', text: 'text-slate-600' },
  aman: { bar: 'bg-emerald-600', text: 'text-slate-900' },
  warning: { bar: 'bg-amber-500', text: 'text-amber-700' },
  over: { bar: 'bg-red-600', text: 'text-red-700' },
}

export default function BudgetSummary({ budget, estimate, spent }: { budget: number; estimate: number; spent: number }) {
  const { status, remaining, percent } = budgetSummary(budget, spent, WARNING_THRESHOLD)
  const row = (label: string, value: string, testId: string, className = '') => (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-600">{label}</dt>
      <dd className={`font-medium ${className}`} data-testid={testId}>
        {value}
      </dd>
    </div>
  )

  return (
    <section className="card space-y-3" data-testid="budget-summary" data-status={status}>
      <dl className="space-y-1">
        {row('Total budget', formatRupiah(budget), 'trip-budget')}
        {row('Estimasi rencana', formatRupiah(estimate), 'summary-estimate')}
        {row('Realisasi', formatRupiah(spent), 'summary-spent')}
        {status !== 'belum-diisi' && row('Sisa budget', formatRupiah(remaining), 'summary-remaining', tone[status].text)}
      </dl>

      {status !== 'belum-diisi' && (
        <div
          role="progressbar"
          aria-label="Budget terpakai"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(percent, 100)}
          aria-valuetext={`${percent}% terpakai`}
          className="h-3 overflow-hidden rounded-full bg-slate-200"
        >
          <div className={`h-full ${tone[status].bar}`} style={{ width: `${Math.min(percent, 100)}%` }} />
        </div>
      )}

      <p role="status" className={`text-sm font-medium ${tone[status].text}`} data-testid="budget-status">
        {status === 'belum-diisi' && 'Budget belum diisi.'}
        {status === 'aman' && `${percent}% terpakai.`}
        {status === 'warning' && `⚠️ Hati-hati, sudah ${percent}% terpakai.`}
        {status === 'over' && `🚨 Over budget ${formatRupiah(-remaining)} (${percent}% terpakai).`}
      </p>
    </section>
  )
}
