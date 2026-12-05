import Sheet from './Sheet'

/*
 * Konfirmasi hapus. Dipakai sebagai pengganti window.confirm, yang bisa ditekan browser HP
 * dan langsung mengembalikan false tanpa menampilkan apa pun.
 * Render di LUAR <Sheet> lain (sebagai saudara), supaya event close tidak ikut menutup induknya.
 */
export default function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel,
}: {
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Sheet title={title} onClose={onCancel}>
      <div data-testid="confirm-dialog">
        <p className="mb-2 break-words text-ink-soft">{message}</p>
        <div className="sheet-footer space-y-2">
          <button type="button" className="btn-danger" onClick={onConfirm} data-testid="confirm-yes">
            Hapus
          </button>
          {/* Batal paling bawah dan terfokus: tap ganda tidak langsung menghapus */}
          <button type="button" className="btn-neutral" onClick={onCancel} data-autofocus data-testid="confirm-no">
            Batal
          </button>
        </div>
      </div>
    </Sheet>
  )
}
