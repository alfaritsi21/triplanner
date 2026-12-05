import { PLAN_TYPES, type PlanType } from '../config/categories'

const color: Record<PlanType, string> = { kuliner: 'bg-accent', tempat: 'bg-sky-ink', aktivitas: 'bg-violet-ink' }

/* Titik kecil penanda jenis rencana / wishlist */
export default function TypeDot({ type, className = '' }: { type: PlanType; className?: string }) {
  return <span role="img" aria-label={PLAN_TYPES[type].label} className={`size-2.5 shrink-0 rounded-full ${color[type]} ${className}`} />
}
