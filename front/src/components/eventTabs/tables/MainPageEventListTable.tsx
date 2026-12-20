import { useAuth } from '../../../hooks/useAuth'
import { EventCalendar } from './EventCalendar'

export function MainPageEventListTable() {
  const { isAuthenticated } = useAuth()
  return <EventCalendar key={String(isAuthenticated)} isAuthenticated={isAuthenticated} />
}
