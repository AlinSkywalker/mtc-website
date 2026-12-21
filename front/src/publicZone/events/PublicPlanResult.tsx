import { useFetchEventDepartmentMemberList } from '../../queries/eventDepartment'
import '../../components/forms/ProfileForm.css'
import '../../components/forms/EquipmentForm.css'
import type { Props } from './planResultForm'
import { Failure } from './PlanResultFailure'
import { Frame } from './PlanResultFrame'
import { AscentResult } from './AscentResult'
import { NamedLab } from './NamedLabResult'
import { TrainingData } from './TrainingResultData'

export function PublicPlanResult(props: Props) {
  const { eventId, departmentId, plan } = props
  const query = useFetchEventDepartmentMemberList({
    eventId,
    departmentId,
    selectedDate: plan.start,
  })
  if (query.isError) return <Failure {...props} retry={() => void query.refetch()} />
  if (!query.data)
    return (
      <Frame {...props}>
        <div role='status'>Загрузка участников…</div>
      </Frame>
    )
  const members = query.data.flatMap((m) =>
    m.member_id ? [{ id: m.member_id, name: m.member_fio || m.fio || String(m.member_id) }] : [],
  )
  if (!members.length) return <Frame {...props}>На эту дату в отделении нет участников.</Frame>
  if (plan.type === 'Восхождение') return <AscentResult {...props} members={members} />
  if (plan.type === 'Лекция' || plan.type === 'Практика')
    return <NamedLab {...props} members={members} />
  return <TrainingData {...props} members={members} labId={plan.laba} />
}
