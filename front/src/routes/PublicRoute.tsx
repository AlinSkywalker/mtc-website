import React from 'react'
import { MainLayout } from '../components/MainLayout'

export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <MainLayout>{children}</MainLayout>
}
