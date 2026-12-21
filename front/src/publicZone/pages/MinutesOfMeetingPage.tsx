import { useAuth } from '../../hooks/useAuth'
import { MinutesList } from '../club/MinutesList'

export function MinutesOfMeetingPage() {
  const { userInfo } = useAuth()
  return userInfo.isClubMember ? <MinutesList /> : null
}
