import { useIsMobile } from '../../hooks/useIsMobile'
import { MembershipApplicationListTable } from '../tables/MembershipApplicationListTable'
import { MobileMembershipApplicationListTable } from '../tables/MobileMembershipApplicationListTable'

export const MembershipApplicationListPage = () => {
  const isMobile = useIsMobile()
  if (isMobile) return <MobileMembershipApplicationListTable />

  return <MembershipApplicationListTable />
}
