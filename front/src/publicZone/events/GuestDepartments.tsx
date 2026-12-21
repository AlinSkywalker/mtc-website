import type { UpcomingEvent } from '../../queries/event'
import { Status } from '../../components/publicEvent/Status'
import { SquadCard } from './SquadCard'
import { getGuestDepartments } from './guestDepartmentsData'

export function GuestDepartments({ event }: { event: UpcomingEvent }) {
  const departments = getGuestDepartments(event)
  if (!departments.length) return <Status empty='Отделения пока не объявлены' />
  return (
    <div className='grid gap-4 md:grid-cols-2'>
      {departments.map(({ key, index, type, start, finish }) => (
        <SquadCard
          key={key}
          dept={{
            id: index,
            depart_tip: type,
            depart_dates: start,
            depart_datef: finish,
          }}
        />
      ))}
    </div>
  )
}
