import React from 'react'
import { MainLayout } from '../components/MainLayout'
import { RequireAuth } from './RequireAuth'

export const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <RequireAuth>
    <MainLayout>{children}</MainLayout>
  </RequireAuth>
)
