import type { UpcomingEvent } from '../../queries/event'
import { Overview } from './EventOverview'

export function GuestDescription({ event }: { event: UpcomingEvent }) {
  return (
    <Overview
      event={event}
      team={[
        { name: event.st_fio, role: 'Старший тренер' },
        { name: event.ob_fio, role: 'Ответственный за безопасность' },
      ]}
      bases={event.base_names_list?.map((name) => ({ name })) || []}
    />
  )
}
