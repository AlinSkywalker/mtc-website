import { MobileApplicationListTable } from '../adminZone/tables/MobileApplicationListTable'
import { useIsMobile } from '../hooks/useIsMobile'
import { ApplicationListTable } from '../adminZone/tables/ApplicationListTable'

export const ApplicationListPage = () => {
  const isMobile = useIsMobile()
  if (isMobile) return <MobileApplicationListTable />

  return <ApplicationListTable />
}
