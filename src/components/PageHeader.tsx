import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Icon from './Icon'

/* Header halaman selain beranda: tombol kembali, judul, aksi kanan */
export default function PageHeader({ title, subtitle, back = '/', children }: { title: string; subtitle?: string; back?: string; children?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 pt-4.5 pb-3">
      <Link to={back} className="icon-btn" aria-label="Kembali">
        <Icon name="back" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="text-[19px] leading-tight font-extrabold break-words">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
      </div>
      {children}
    </header>
  )
}
