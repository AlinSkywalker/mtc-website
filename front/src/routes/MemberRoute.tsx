import React from 'react'
import { Navigate } from 'react-router-dom'
import { MainLayout } from '../components/MainLayout'
import { ForbiddenPage } from '../publicZone/pages/ForbiddenPage'
import { useAuth } from '../hooks/useAuth'

export const MemberRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, userInfo } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to='/crm/login' />
  }
  if (!userInfo.isClubMember) {
    return (
      <MainLayout publicNav>
        <ForbiddenPage />
      </MainLayout>
    )
  }
  return <MainLayout>{children}</MainLayout>
}
