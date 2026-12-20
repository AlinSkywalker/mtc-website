import React from 'react'
import { Navigate } from 'react-router-dom'
import { MainLayout } from '../components/MainLayout'
import { useAuth } from '../hooks/useAuth'

export const LoginRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? (
    <Navigate to='/' replace />
  ) : (
    <MainLayout withProfile={false}>{children}</MainLayout>
  )
}
