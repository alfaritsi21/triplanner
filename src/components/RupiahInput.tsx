import type { InputHTMLAttributes } from 'react'
import { parseRupiah } from '../utils/money'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: number
  onChange: (value: number) => void
}

/* Input nominal: keyboard angka di HP, otomatis diberi titik ribuan */
export default function RupiahInput({ value, onChange, className = 'input', ...rest }: Props) {
  return (
    <input
      placeholder="0"
      {...rest}
      className={className}
      inputMode="numeric"
      value={value ? value.toLocaleString('id-ID') : ''}
      onChange={(e) => onChange(parseRupiah(e.target.value))}
    />
  )
}
