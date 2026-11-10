import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { BoardMemberItem } from '../types/api'

export function useFetchBoardMembers() {
  return useQuery({
    queryKey: ['boardMembers'],
    queryFn: async (): Promise<BoardMemberItem[]> => {
      const { data } = await apiClient.get(`/api/boardMembers/`)
      return data
    },
  })
}
