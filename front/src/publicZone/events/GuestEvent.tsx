import { useFetchMainPageEventList } from '../../queries/event'
import { Status } from '../../components/publicEvent/Status'
import { EventNotice } from './EventNotice'
import { EventCard } from './EventCard'
import { LoginPrompt } from './LoginPrompt'

export function GuestEvent({ id }: { id: number }) {
  const { data, isLoading, isError, refetch } = useFetchMainPageEventList()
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
  const event = data?.find((item) => item.id === id)
  return event ? (
    <EventCard guest event={event} levels={event.depart_types_list} />
  ) : (
    <EventNotice>
      <LoginPrompt>
        Гостям доступны только текущие и будущие мероприятия. Войдите, чтобы посмотреть прошедшие.
      </LoginPrompt>
    </EventNotice>
  )
}
