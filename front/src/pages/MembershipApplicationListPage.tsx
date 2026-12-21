import { useIsMobile } from '../hooks/useIsMobile'
import { MembershipApplicationListTable } from '../adminZone/tables/MembershipApplicationListTable'
import { MobileMembershipApplicationListTable } from '../adminZone/tables/MobileMembershipApplicationListTable'

export const MembershipApplicationListPage = () => {
  const isMobile = useIsMobile()
  if (isMobile) return <MobileMembershipApplicationListTable />

  return <MembershipApplicationListTable />
}
