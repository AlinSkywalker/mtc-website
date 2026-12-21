import { useFetchEventInstructorsList, type EventDetails } from '../../queries/event'
import { useFetchEventBaseList } from '../../queries/eventBase'
import { Overview } from './EventOverview'

export function Description({ event }: { event: EventDetails }) {
  const instructors = useFetchEventInstructorsList(event.id)
  const bases = useFetchEventBaseList(event.id)
  const team = [
    { name: event.st?.fio, id: event.st?.id, role: 'Старший тренер' },
    { name: event.ob?.fio, id: event.ob?.id, role: 'Ответственный за безопасность' },
    { name: event.doctor?.fio, id: event.doctor?.id, role: 'Врач' },
    ...(instructors.data || []).map((m) => ({
      name: m.fio,
      id: Number(m.member_id),
      role: 'Инструктор',
    })),
  ]
  return (
    <Overview
      event={event}
      team={team}
      bases={(bases.data || []).map((b) => ({ name: b.base_name, id: b.base_id }))}
    />
  )
}
