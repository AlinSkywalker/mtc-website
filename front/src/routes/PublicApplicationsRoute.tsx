import { Navigate } from 'react-router-dom'
import { MainLayout } from '../components/MainLayout'
import { PublicEventApplications } from '../publicZone/pages/PublicEventApplications'
import { Status } from '../components/publicEvent/Status'
import { ForbiddenPage } from '../publicZone/pages/ForbiddenPage'
import { useAuth } from '../hooks/useAuth'

export function PublicApplicationsRoute() {
  const { isAuthenticated, isLoadingUserInfo, userInfo } = useAuth()
  if (!isAuthenticated) return <Navigate to='/crm/login' />

  return (
    <MainLayout publicNav>
      {isLoadingUserInfo ? (
        <div className='club mx-auto max-w-6xl p-4'>
          <Status loading subject='профиль' />
        </div>
      ) : userInfo.role === 'ADMIN_ROLE' || userInfo.isHeadCoach ? (
        <PublicEventApplications key={userInfo.id} />
      ) : (
        <ForbiddenPage />
      )}
    </MainLayout>
  )
}
