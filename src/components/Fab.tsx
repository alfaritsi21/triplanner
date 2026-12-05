import Icon from './Icon'

/* Pil "Catat" melayang di kanan bawah. Halaman yang memakainya perlu class "has-fab". */
export default function Fab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    // selebar kolom konten, supaya di laptop pilnya tetap menempel ke kolom, bukan ke tepi jendela
    <div className="pointer-events-none fixed inset-x-page bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-[calc(var(--container-2xl)-2*var(--spacing-page))] justify-end">
      <button type="button" onClick={onClick} aria-label={label} data-testid="expense-fab" className="btn pointer-events-auto flex h-13 w-auto items-center gap-2 px-6 py-0">
        <Icon name="plus" strokeWidth={2.5} />
        Catat
      </button>
    </div>
  )
}
