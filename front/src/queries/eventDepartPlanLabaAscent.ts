import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/api'
import type { EventDepartPlanLabaAscentItem } from '../types/api'

export function useFetchEventDepartPlanLabaAscent(
  eventId: number | undefined | null,
  departmentId: number | undefined | null,
  planId: number | undefined | null,
) {
  let fetchUrl = `/api/eventList/${eventId}/department/${departmentId}/plan/${planId}/labaAscents`
  return useQuery({
    queryKey: ['event', eventId, 'department', departmentId, 'plan', planId, 'labaAscents'],
    queryFn: async (): Promise<EventDepartPlanLabaAscentItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}
