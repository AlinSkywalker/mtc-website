import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/api'
import type { MinutesOfMeetingsItem } from '../types/api'

export const useFetchMinutesOfMeetings = () => {
  return useQuery({
    queryKey: ['minutesOfMeetings'],
    queryFn: async (): Promise<MinutesOfMeetingsItem[]> => {
      const { data } = await apiClient.get<MinutesOfMeetingsItem[]>('/api/minutesOfMeetings/')
      return data
    },
  })
}
