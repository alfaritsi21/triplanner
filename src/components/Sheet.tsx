import { useLayoutEffect, useRef, type ReactNode } from 'react'

/* Bottom sheet memakai <dialog> bawaan: fokus terkunci dan Esc/tombol back menutup */
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)

  // useLayoutEffect: masih satu rangkaian dengan tap pengguna, syarat keyboard HP mau muncul
  useLayoutEffect(() => {
    const dialog = ref.current!
    if (dialog.open) return
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-slate-50 p-4 text-slate-900 backdrop:bg-black/40"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" onClick={onClose} className="px-2 py-2 text-sm text-slate-600" data-testid="sheet-close">
          Tutup
        </button>
      </div>
      {children}
    </dialog>
  )
}
