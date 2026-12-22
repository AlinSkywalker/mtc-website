import apiClient from '../api/api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { MemberItem } from '../types/api'
import type { components } from '../../../api/openapi'
import { parseISO } from 'date-fns'

type ActivitySharing = components['schemas']['ActivitySharing']
type Profile = MemberItem<Date | null> & ActivitySharing
type ProfileResponse = MemberItem<string | null> & ActivitySharing

export function useFetchProfile(id: number) {
  return useQuery({
    queryKey: ['profile', id],
    enabled: id > 0,
    queryFn: async ({ signal }): Promise<Profile> => {
      const { data } = await apiClient.get<ProfileResponse>(`/api/profile/${id}`, { signal })
      return {
        ...data,
        date_birth: data.date_birth ? parseISO(data.date_birth) : null,
      }
    },
  })
}

export function useUpdateActivitySharing(userId: number, memberId: number | undefined) {
  const client = useQueryClient()
  const profileKey = ['profile', userId]

  return useMutation({
    mutationFn: async (shareActivity: boolean) => {
      const { data } = await apiClient.patch<ActivitySharing>('/api/profile/activity-sharing', {
        share_activity: shareActivity,
      })
      return data
    },
    onSuccess: async (setting) => {
      await client.cancelQueries({ queryKey: profileKey })
      client.setQueryData<Profile>(profileKey, (profile) => profile && { ...profile, ...setting })
      await client.invalidateQueries({ queryKey: ['publicMember', memberId] })
    },
  })
}
