import { useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { NotFoundPage } from './NotFoundPage'
import { SignedInEvent } from '../components/publicEvent/SignedInEvent'
import { GuestEvent } from '../components/publicEvent/GuestEvent'

export function PublicEventPage() {
  const { isAuthenticated } = useAuth()
  const id = Number(useParams().id)
  if (!Number.isSafeInteger(id) || id <= 0) return <NotFoundPage />
  return isAuthenticated ? <SignedInEvent id={id} /> : <GuestEvent id={id} />
}
