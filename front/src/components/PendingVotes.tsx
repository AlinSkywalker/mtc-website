import { useAuth } from '../hooks/useAuth'
import { useFetchMembershipApplicationList } from '../queries/membershipApplication'
import { Indicator } from './ApplicationStatusDot'

export function PendingVotes() {
  const {
    userInfo: { memberId },
  } = useAuth()
  const { data } = useFetchMembershipApplicationList()
  const pending =
    memberId > 0 &&
    data?.some((item) => item.status === 'Новая' && !item.voting_results?.[memberId])
  return pending ? <Indicator label='Есть новые заявки, по которым вы ещё не голосовали' /> : null
}
