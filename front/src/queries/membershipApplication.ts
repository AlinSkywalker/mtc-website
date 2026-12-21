import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { MembershipApplicationItem } from '../types/api'

export function useFetchMembershipApplicationList() {
  return useQuery({
    queryKey: ['membershipApplication'],
    queryFn: async (): Promise<MembershipApplicationItem[]> => {
      const { data } = await apiClient.get<MembershipApplicationItem[]>(
        `/api/membershipApplication`,
      )
      return data
    },
  })
}
