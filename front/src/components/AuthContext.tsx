import React, { createContext, useEffect, useState } from 'react'

export interface UserInfo {
  id: number
  role: string
  memberId: number
  isClubMember: boolean
  isBoardMember: boolean
}

export interface AuthContextValue {
  isAuthenticated: boolean
  setIsAuthenticated: (value: boolean) => void
  userInfo: UserInfo
  setUserInfo: (info: UserInfo) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const savedToken = localStorage.getItem('token')
  const [isAuthenticated, setIsAuthenticated] = useState(!!savedToken)
  const [userInfo, setUserInfo] = useState<UserInfo>({
    id: -1,
    role: '',
    memberId: -1,
    isClubMember: false,
    isBoardMember: false,
  })

  useEffect(() => {
    const token = localStorage.getItem('token')
    // Validate token with the server and set isAuthenticated accordingly
    setIsAuthenticated(!!token)
  }, [])

  const contextValue: AuthContextValue = { isAuthenticated, setIsAuthenticated, userInfo, setUserInfo }

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
