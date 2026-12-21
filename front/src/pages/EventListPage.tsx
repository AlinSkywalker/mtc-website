import { EventListTable } from '../adminZone/eventTabs/tables/EventListTable'
import { MobileEventListTable } from '../adminZone/eventTabs/mobileTables/MobileEventListTable'
import { useIsMobile } from '../hooks/useIsMobile'

export const EventListPage = () => {
  const isMobile = useIsMobile()

  if (isMobile) return <MobileEventListTable />

  return <EventListTable />
}
