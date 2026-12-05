import { useLayoutEffect, useRef, type ReactNode } from 'react'

/*
 * Bottom sheet memakai <dialog> bawaan: fokus terkunci dan Esc/tombol back menutup.
 * Isi sheet harus diakhiri elemen .sheet-footer (tombol utama, menempel di bawah).
 */
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)

  // useLayoutEffect: masih satu rangkaian dengan tap pengguna, syarat keyboard HP mau muncul
  useLayoutEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }

    // Keyboard HP: sheet diangkat dan dipendekkan mengikuti area yang benar-benar terlihat.
    // Perlu untuk iOS, yang tidak mengecilkan layout saat keyboard muncul.
    const viewport = window.visualViewport
    if (!viewport) return
    function fit() {
      if (viewport!.scale > 1.01) return // sedang pinch-zoom, bukan keyboard
      const covered = Math.max(0, window.innerHeight - viewport!.height - viewport!.offsetTop)
      dialog.style.marginBottom = `${covered}px`
      dialog.style.maxHeight = `${Math.round(viewport!.height * 0.95)}px`
      if (dialog.contains(document.activeElement)) document.activeElement!.scrollIntoView({ block: 'nearest' })
    }
    fit()
    viewport.addEventListener('resize', fit)
    viewport.addEventListener('scroll', fit)
    return () => {
      viewport.removeEventListener('resize', fit)
      viewport.removeEventListener('scroll', fit)
    }
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      // scroll-pb: input yang difokus tidak bersembunyi di balik footer
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-2xl scroll-pb-28 overflow-y-auto rounded-t-2xl bg-slate-50 px-4 pt-4 text-slate-900 backdrop:bg-black/40"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" onClick={onClose} className="px-2 py-2 text-sm text-slate-600" data-testid="sheet-close">
          Tutup
        </button>
      </div>
      {children}
    </dialog>
  )
}
