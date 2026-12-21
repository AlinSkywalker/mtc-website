import { useFetchEvent } from '../../queries/event'
import { useFetchEventDepartmentList } from '../../queries/eventDepartment'
import { Status } from '../../components/publicEvent/Status'
import { EventNotice } from './EventNotice'
import { EventCard } from './EventCard'

export function SignedInEvent({ id }: { id: number }) {
  const { data, isLoading, isError, refetch } = useFetchEvent(id)
  const departments = useFetchEventDepartmentList(id)
  if (isLoading || isError || !data)
    return (
      <EventNotice>
        <Status
          subject='мероприятие'
          loading={isLoading}
          error={isError || !data}
          retry={() => void refetch()}
        />
      </EventNotice>
    )
  return (
    <EventCard
      guest={false}
      event={data}
      levels={departments.data?.map((d) => d.depart_tip || '')}
    />
  )
}
