import { useFetchLaboratoryByName } from '../../queries/dictionary'
import type { FormProps } from './planResultForm'
import { Failure } from './PlanResultFailure'
import { Frame } from './PlanResultFrame'
import { TrainingData } from './TrainingResultData'

export function NamedLab(props: FormProps) {
  const lab = useFetchLaboratoryByName(props.plan.type === 'Лекция' ? 'Лекторий' : 'Практорий')
  if (lab.isError) return <Failure {...props} retry={() => void lab.refetch()} />
  if (!lab.data)
    return (
      <Frame {...props}>
        <div role='status'>Загрузка лаборатории…</div>
      </Frame>
    )
  return <TrainingData {...props} labId={lab.data.id} />
}
