import { formatDayNumber, formatMonth } from '../config/format'

/* Blok tanggal yang terlihat masuk ke dalam kartu. Warna teks diatur pemakai lewat className. */
export default function DateBadge({ date, className = 'text-ink' }: { date: string; className?: string }) {
  return (
    <span className={`flex h-14 w-13 shrink-0 flex-col items-center justify-center rounded-ctl border border-badge-line bg-canvas shadow-inset ${className}`}>
      <span className="text-xl leading-none font-extrabold">{formatDayNumber(date)}</span>
      <span className="mt-1 text-[11px] leading-none font-bold">{formatMonth(date)}</span>
    </span>
  )
}
