import { isAxiosError } from 'axios'
import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/api'
import type { components } from '../../../api/openapi'

export type PublicMember = components['schemas']['PublicMember']

export function usePublicMember(id: number | null) {
  return useQuery({
    queryKey: ['publicMember', id],
    enabled: id !== null,
    gcTime: 0,
    refetchOnWindowFocus: true,
    queryFn: async ({ signal }): Promise<PublicMember> => {
      const { data } = await apiClient.get<PublicMember>(`/api/public/members/${id}`, { signal })
      return data
    },
    retry: (attempt, error) =>
      attempt < 2 && !(isAxiosError(error) && error.response?.status === 404),
  })
}
