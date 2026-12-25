import React from 'react'
import { Navigate } from 'react-router-dom'
import { MainLayout } from '../components/MainLayout'
import { Status } from '../components/publicEvent/Status'
import { ForbiddenPage } from '../publicZone/pages/ForbiddenPage'
import { useAuth } from '../hooks/useAuth'

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoadingUserInfo, userInfo } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to='/crm/login' />
  }
  if (isLoadingUserInfo || userInfo.id === -1) {
    return (
      <div className='club mx-auto max-w-6xl p-4'>
        <Status
          loading={isLoadingUserInfo}
          error={!isLoadingUserInfo}
          subject='профиль'
          retry={() => window.location.reload()}
        />
      </div>
    )
  }
  if (userInfo.role !== 'ADMIN_ROLE') {
    return (
      <MainLayout publicNav>
        <ForbiddenPage />
      </MainLayout>
    )
  }
  return <MainLayout>{children}</MainLayout>
}
