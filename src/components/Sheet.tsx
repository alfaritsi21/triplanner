import { useLayoutEffect, useRef, type ReactNode } from 'react'
import Icon from './Icon'

/*
 * Bottom sheet memakai <dialog> bawaan: fokus terkunci dan Esc/tombol back menutup.
 * Isi sheet harus diakhiri elemen .sheet-footer (tombol utama, menempel di bawah).
 */
export default function Sheet({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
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
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-2xl scroll-pb-24 overflow-y-auto rounded-t-sheet bg-white px-page pt-2.5 text-ink shadow-sheet backdrop:bg-ink/50"
    >
      <div aria-hidden="true" className="mx-auto h-1.25 w-10 rounded-full bg-handle" />
      <div className="mt-2.5 mb-3 flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold">{title}</h2>
          {subtitle && <p className="truncate text-[13px] text-muted">{subtitle}</p>}
        </div>
        <button type="button" onClick={onClose} className="flex size-11 shrink-0 items-center justify-center rounded-ctl bg-soft text-muted-strong" aria-label="Tutup" data-testid="sheet-close">
          <Icon name="close" size={18} strokeWidth={2.4} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
