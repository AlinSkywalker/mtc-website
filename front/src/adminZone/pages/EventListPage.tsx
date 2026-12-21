import { EventListTable } from '../eventTabs/tables/EventListTable'
import { MobileEventListTable } from '../eventTabs/mobileTables/MobileEventListTable'
import { useIsMobile } from '../../hooks/useIsMobile'

export const EventListPage = () => {
  const isMobile = useIsMobile()

  if (isMobile) return <MobileEventListTable />

  return <EventListTable />
}
