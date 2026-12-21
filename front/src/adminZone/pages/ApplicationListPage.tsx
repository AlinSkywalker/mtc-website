import { MobileApplicationListTable } from '../tables/MobileApplicationListTable'
import { useIsMobile } from '../../hooks/useIsMobile'
import { ApplicationListTable } from '../tables/ApplicationListTable'

export const ApplicationListPage = () => {
  const isMobile = useIsMobile()
  if (isMobile) return <MobileApplicationListTable />

  return <ApplicationListTable />
}
