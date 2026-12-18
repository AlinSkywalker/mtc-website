import { useAuth } from './useAuth'

export const useIsAdmin = () => {
  const {
    userInfo: { role },
  } = useAuth()
  return role === 'ADMIN_ROLE'
}

export const useIsMainAdmin = () => {
  const {
    userInfo: { memberId },
  } = useAuth()
  return memberId == 4 || memberId == 1
}

export const useIsBoardMember = () => {
  const {
    userInfo: { isBoardMember },
  } = useAuth()
  const isMainAdmin = useIsMainAdmin()
  return isBoardMember || isMainAdmin
}
