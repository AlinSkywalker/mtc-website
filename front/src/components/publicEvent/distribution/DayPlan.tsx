import type { DepartPlanItem } from '../../../types/api'

export function DayPlan({
  plans = [],
  unavailable,
}: {
  plans?: DepartPlanItem[]
  unavailable?: boolean
}) {
  if (unavailable) return <span className='text-sm text-muted-foreground'>План недоступен</span>
  return plans.length ? (
    <ul className='grid gap-1 text-sm text-muted-foreground'>
      {plans.map((plan) => (
        <li key={plan.id}>
          {[plan.type, plan.mount_name, plan.rout_name, plan.rout_comp, plan.laba_name, plan.place]
            .filter(Boolean)
            .join(' · ')}
          {plan.comment && <span className='block whitespace-pre-wrap'>{plan.comment}</span>}
        </li>
      ))}
    </ul>
  ) : (
    <span className='text-sm text-muted-foreground'>План не задан</span>
  )
}
