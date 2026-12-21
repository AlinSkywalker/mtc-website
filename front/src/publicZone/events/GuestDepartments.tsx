import type { UpcomingEvent } from '../../queries/event'
import { Status } from '../../components/publicEvent/Status'
import { SquadCard } from './SquadCard'

export function GuestDepartments({ event }: { event: UpcomingEvent }) {
  if (!event.depart_types_list?.length) return <Status empty='Отделения пока не объявлены' />
  return (
    <div className='grid gap-4 md:grid-cols-2'>
      {event.depart_types_list.map((type, i) => (
        <SquadCard
          key={i}
          dept={{
            id: i,
            depart_tip: type,
            depart_dates: event.depart_start_dates_list?.[i],
            depart_datef: event.depart_finish_dates_list?.[i],
          }}
        />
      ))}
    </div>
  )
}
