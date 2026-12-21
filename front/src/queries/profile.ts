import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { MemberItem } from '../types/api'
import { parseISO } from 'date-fns'

export function useFetchProfile(id: number) {
  return useQuery({
    queryKey: ['profile', id],
    enabled: id > 0,
    queryFn: async (): Promise<MemberItem<Date | null>> => {
      const { data } = await apiClient.get<MemberItem<string | null>>(`/api/profile/${id}`)
      return {
        ...data,
        date_birth: data.date_birth ? parseISO(data.date_birth) : null,
      }
    },
  })
}
