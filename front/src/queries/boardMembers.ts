import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { paths } from '../../../api/openapi'

const route = '/boardMembers/' satisfies keyof paths
type BoardMembersResponse =
  paths[typeof route]['get']['responses'][200]['content']['application/json']

export function useFetchBoardMembers() {
  return useQuery({
    queryKey: ['boardMembers'],
    queryFn: async () => {
      const { data } = await apiClient.get<BoardMembersResponse>(`/api${route}`)
      return data
    },
  })
}
