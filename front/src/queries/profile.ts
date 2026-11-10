import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { MemberItem } from '../types/api'
import { parseISO } from 'date-fns'

export function useFetchProfile(id: number) {
  return useQuery({
    queryKey: ['profile', id],
    queryFn: async (): Promise<MemberItem> => {
      if (!id) return {} as MemberItem
      const { data } = await apiClient.get(`/api/profile/${id}`)
      return {
        ...data,
        date_birth: data.date_birth ? parseISO(data.date_birth) : null,
      }
    },
  })
}
