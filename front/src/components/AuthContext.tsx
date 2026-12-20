import apiClient from '../api/api'
import React, { createContext, useCallback, useEffect, useState } from 'react'
import type { operations } from '../../../api/openapi'

type CurrentUserResponse =
  operations['getCurrentUser']['responses'][200]['content']['application/json']

export interface UserInfo {
  id: number
  role: string
  memberId: number
  isClubMember: boolean
  isBoardMember: boolean
  isHeadCoach: boolean
}

export interface AuthContextValue {
  isAuthenticated: boolean
  isLoadingUserInfo: boolean
  setIsAuthenticated: (value: boolean) => void
  userInfo: UserInfo
  setUserInfo: (info: UserInfo) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const savedToken = localStorage.getItem('token')
  const [authenticated, setAuthenticated] = useState(!!savedToken)
  const [isLoadingUserInfo, setIsLoadingUserInfo] = useState(!!savedToken)
  const setIsAuthenticated = useCallback((authenticated: boolean) => {
    setAuthenticated(authenticated)
    setIsLoadingUserInfo(authenticated)
  }, [])
  const [userInfo, setUserInfo] = useState<UserInfo>({
    id: -1,
    role: '',
    memberId: -1,
    isClubMember: false,
    isBoardMember: false,
    isHeadCoach: false,
  })

  useEffect(() => {
    if (!authenticated) return
    const controller = new AbortController()
    apiClient
      .get<CurrentUserResponse>('/api/current', { signal: controller.signal })
      .then(({ data }) => {
        setUserInfo({
          id: data.id,
          role: data.role,
          memberId: data.memberId,
          isClubMember: Boolean(data.isClubMember),
          isBoardMember: data.isBoardMember,
          isHeadCoach: Boolean(data.isHeadCoach),
        })
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error(error)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingUserInfo(false)
      })
    return () => controller.abort()
  }, [authenticated])

  const contextValue: AuthContextValue = {
    isAuthenticated: authenticated,
    isLoadingUserInfo,
    setIsAuthenticated,
    userInfo,
    setUserInfo,
  }

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
