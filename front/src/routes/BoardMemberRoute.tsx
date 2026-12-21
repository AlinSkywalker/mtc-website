import React from 'react'
import { Navigate } from 'react-router-dom'
import { MainLayout } from '../components/MainLayout'
import { useIsBoardMember } from '../hooks/useIsAdmin'
import { ForbiddenPage } from '../publicZone/pages/ForbiddenPage'
import { useAuth } from '../hooks/useAuth'

export const BoardMemberRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const isBoardMember = useIsBoardMember()

  if (!isAuthenticated) {
    return <Navigate to='/crm/login' />
  }
  if (!isBoardMember) {
    return (
      <MainLayout publicNav>
        <ForbiddenPage />
      </MainLayout>
    )
  }
  return <MainLayout>{children}</MainLayout>
}
