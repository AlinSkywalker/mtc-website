import { useFetchLaboratoryByName } from '../../../queries/dictionary'
import { PlanLabaAcceptDayDialog } from './PlanLabaAcceptDayDialog'

export function LabaResult(props: React.ComponentProps<typeof PlanLabaAcceptDayDialog>) {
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
