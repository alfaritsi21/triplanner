import Icon from './Icon'

/* CTA melayang: catat pengeluaran. Halaman yang memakainya perlu padding bawah (class "has-fab"). */
export default function Fab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-page bottom-[calc(1.5rem+env(safe-area-inset-bottom))] mx-auto max-w-2xl">
      <button type="button" onClick={onClick} data-testid="expense-fab" className="btn pointer-events-auto flex h-13.5 items-center justify-center gap-2 py-0">
        <Icon name="plus" strokeWidth={2.5} className="shrink-0" />
        <span className="truncate">{label}</span>
      </button>
    </div>
  )
}
