import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { paths } from '../../../api/openapi'

const route = '/regionalOffices/' satisfies keyof paths
type RegionalOfficesResponse =
  paths[typeof route]['get']['responses'][200]['content']['application/json']

export function useFetchRegionalOffices() {
  return useQuery({
    queryKey: ['regionalOffices'],
    queryFn: async () => {
      const { data } = await apiClient.get<RegionalOfficesResponse>(`/api${route}`)
      return data
    },
  })
}
