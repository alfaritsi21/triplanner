import type { InputHTMLAttributes } from 'react'
import Icon from './Icon'

/* Checkbox asli dengan tampilan kotak 24px; area sentuhnya 44px */
export default function CheckBox(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="relative -my-2.5 -mr-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center">
      <input {...props} type="checkbox" className="peer size-6 cursor-pointer appearance-none rounded-lg border-2 border-check bg-white checked:border-success checked:bg-success" />
      <Icon name="check" size={14} strokeWidth={3} className="pointer-events-none absolute text-white opacity-0 peer-checked:opacity-100" />
    </label>
  )
}
