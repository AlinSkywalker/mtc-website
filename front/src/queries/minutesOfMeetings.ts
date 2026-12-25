import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../api/api'
import type { MinutesOfMeetingsItem } from '../types/api'

const minutesOfMeetingsKey = ['minutesOfMeetings']
const minutesOfMeetingsPath = '/api/minutesOfMeetings/'

export const useFetchMinutesOfMeetings = () => {
  return useQuery({
    queryKey: minutesOfMeetingsKey,
    queryFn: async (): Promise<MinutesOfMeetingsItem[]> => {
      const { data } = await apiClient.get<MinutesOfMeetingsItem[]>(minutesOfMeetingsPath)
      return data
    },
  })
}

export function useUploadMinutesOfMeeting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData()
      body.append('file', file)
      await apiClient.post(minutesOfMeetingsPath, body)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: minutesOfMeetingsKey }),
  })
}
