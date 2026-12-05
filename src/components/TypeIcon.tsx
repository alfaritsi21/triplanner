import { PLAN_TYPES, type PlanType } from '../config/categories'
import Icon, { type IconName } from './Icon'

const style: Record<PlanType, { icon: IconName; className: string }> = {
  kuliner: { icon: 'utensils', className: 'bg-peach text-accent' },
  tempat: { icon: 'pin', className: 'bg-sky-tile text-sky-ink' },
  aktivitas: { icon: 'star', className: 'bg-violet-tile text-violet-ink' },
}

/* Tile ikon per jenis rencana / wishlist */
export default function TypeIcon({ type }: { type: PlanType }) {
  return (
    <span role="img" aria-label={PLAN_TYPES[type].label} className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${style[type].className}`}>
      <Icon name={style[type].icon} />
    </span>
  )
}
