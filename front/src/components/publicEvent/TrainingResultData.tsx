import { useFetchEventDepartPlanLabaAscent } from '../../queries/eventDepartPlanLabaAscent'
import { useFetchLaboratoryRouteDictionaryList } from '../../queries/dictionary'
import type { FormProps } from './planResultForm'
import { Failure } from './PlanResultFailure'
import { Frame } from './PlanResultFrame'
import { TrainingResult } from './TrainingResult'

export function TrainingData(props: FormProps & { labId?: number }) {
  const { eventId, departmentId, plan, labId } = props
  const routes = useFetchLaboratoryRouteDictionaryList({ laboratoryId: labId })
  const saved = useFetchEventDepartPlanLabaAscent(eventId, departmentId, plan.id)
  if (routes.isError || saved.isError)
    return (
      <Failure
        {...props}
        retry={() => {
          void routes.refetch()
          void saved.refetch()
        }}
      />
    )
  if (!routes.data || !saved.data)
    return (
      <Frame {...props}>
        <div role='status'>Загрузка трасс…</div>
      </Frame>
    )
  if (!routes.data.length) return <Frame {...props}>В этой лаборатории пока нет трасс.</Frame>
  return <TrainingResult {...props} routes={routes.data} saved={saved.data} />
}
