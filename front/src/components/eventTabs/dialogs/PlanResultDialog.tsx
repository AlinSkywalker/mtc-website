import { PublicPlanResult } from '../../publicEvent/PublicPlanResult'
import type { DepartPlanItem } from '../../../types/api'
import { useFetchLaboratoryByName } from '../../../queries/dictionary'
import { PlanAscentAcceptDayDialog } from './PlanAscentAcceptDayDialog'
import { PlanLabaAcceptDayDialog } from './PlanLabaAcceptDayDialog'

export function planResultState(plan: DepartPlanItem) {
  if (!plan.start) return 'hidden'
  const future = new Date() < new Date(plan.start)
  if (plan.type === 'Восхождение') {
    const unchanged = !plan.prev_accepted_route || plan.route === plan.prev_accepted_route
    return future || !plan.route || (plan.accepted && unchanged) ? 'disabled' : 'enabled'
  }
  if (['Занятие', 'Лекция', 'Практика'].includes(plan.type ?? '')) {
    return future || (plan.type === 'Занятие' && !plan.laba) || plan.accepted
      ? 'disabled'
      : 'enabled'
  }
  return 'hidden'
}

export function PlanResultDialog({
  eventId,
  departmentId,
  plan,
  publicView,
  onClose,
}: {
  eventId: number
  departmentId: number
  plan: DepartPlanItem
  publicView?: boolean
  onClose: () => void
}) {
  if (publicView) {
    return (
      <PublicPlanResult
        eventId={eventId}
        departmentId={departmentId}
        plan={plan}
        onClose={onClose}
      />
    )
  }
  const props = {
    eventId,
    departmentId,
    selectedPlan: plan,
    selectedDate: plan.start,
    open: true,
    setOpen: onClose,
  }
  if (plan.type === 'Восхождение') return <PlanAscentAcceptDayDialog {...props} />
  return <LabaResult {...props} />
}

function LabaResult(props: React.ComponentProps<typeof PlanLabaAcceptDayDialog>) {
  const lectures = useFetchLaboratoryByName('Лекторий')
  const practice = useFetchLaboratoryByName('Практорий')
  return (
    <PlanLabaAcceptDayDialog
      {...props}
      lecturesLabaId={lectures.data?.id}
      practiceLabaId={practice.data?.id}
    />
  )
}
