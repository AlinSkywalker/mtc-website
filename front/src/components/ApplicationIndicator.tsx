import { useAuth } from '../hooks/useAuth'
import { useFetchApplicationList } from '../queries/application'
import { useFetchMembershipApplicationList } from '../queries/membershipApplication'

function Indicator({ label }: { label: string }) {
  return (
    <span
      role='img'
      aria-label={label}
      title={label}
      className='ml-2 inline-block size-2.5 shrink-0 rounded-full bg-primary align-middle'
    />
  )
}

function PendingApplications() {
  const { data } = useFetchApplicationList()
  return data?.some((item) => !item.accepted) ? (
    <Indicator label='Есть непринятые заявки на мероприятия' />
  ) : null
}

function PendingVotes() {
  const {
    userInfo: { memberId },
  } = useAuth()
  const { data } = useFetchMembershipApplicationList()
  const pending =
    memberId > 0 &&
    data?.some((item) => item.status === 'Новая' && !item.voting_results?.[memberId])
  return pending ? <Indicator label='Есть новые заявки, по которым вы ещё не голосовали' /> : null
}

export function ApplicationIndicator({ name }: { name?: string }) {
  if (name === 'applications') return <PendingApplications />
  if (name === 'membershipApplication') return <PendingVotes />
  return null
}
