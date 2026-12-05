/* Tombol catat pengeluaran yang selalu terlihat */
export default function Fab({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Catat pengeluaran"
      data-testid="expense-fab"
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] size-16 rounded-full bg-emerald-700 text-3xl text-white shadow-lg"
    >
      +
    </button>
  )
}
