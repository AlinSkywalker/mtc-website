import { useAuth } from '../hooks/useAuth'
import { MinutesList } from '../publicZone/club/MinutesList'

export function MinutesOfMeetingPage() {
  const { userInfo } = useAuth()
  return userInfo.isClubMember ? <MinutesList /> : null
}
