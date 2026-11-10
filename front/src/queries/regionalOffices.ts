import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { RegionalOfficeItem } from '../types/api'

export function useFetchRegionalOffices() {
  return useQuery({
    queryKey: ['regionalOffices'],
    queryFn: async (): Promise<RegionalOfficeItem[]> => {
      const { data } = await apiClient.get(`/api/regionalOffices/`)
      return data
    },
  })
}
