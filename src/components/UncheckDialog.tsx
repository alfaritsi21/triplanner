import { formatRupiah } from '../config/format'
import Sheet from './Sheet'

/* Batal centang item yang punya pengeluaran tertaut: hapus, biarkan, atau batal */
export default function UncheckDialog({
  title,
  count,
  total,
  onDelete,
  onKeep,
  onCancel,
}: {
  title: string
  count: number
  total: number
  onDelete: () => void
  onKeep: () => void
  onCancel: () => void
}) {
  return (
    <Sheet title="Batal selesai?" onClose={onCancel}>
      <div data-testid="uncheck-dialog">
        <p className="mb-2 break-words text-ink-soft">
          "{title}" punya {count > 1 ? `${count} pengeluaran` : 'pengeluaran'} tertaut sebesar {formatRupiah(total)}.
        </p>
        <div className="sheet-footer space-y-2">
          <button type="button" className="btn-danger" onClick={onDelete} data-testid="uncheck-delete">
            Hapus juga pengeluarannya
          </button>
          <button type="button" className="btn" onClick={onKeep} data-testid="uncheck-keep">
            Biarkan pengeluarannya
          </button>
          {/* Batal paling bawah dan terfokus, sama seperti ConfirmDialog */}
          <button type="button" className="btn-neutral" onClick={onCancel} data-autofocus data-testid="uncheck-cancel">
            Batal
          </button>
        </div>
      </div>
    </Sheet>
  )
}
