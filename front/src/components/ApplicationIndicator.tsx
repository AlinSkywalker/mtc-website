import { PendingApplications } from './PendingApplications'
import { PendingVotes } from './PendingVotes'

export function ApplicationIndicator({ name }: { name?: string }) {
  if (name === 'applications') return <PendingApplications />
  if (name === 'membershipApplication') return <PendingVotes />
  return null
}
