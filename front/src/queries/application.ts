import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { EventApplicationItem } from '../types/api'

export function useFetchApplicationList() {
  return useQuery({
    queryKey: ['applicationList'],
    queryFn: async (): Promise<EventApplicationItem[]> => {
      const { data } = await apiClient.get(`/api/applicationList`)
      return data
    },
  })
}
