import apiClient from '../api/api'
import { useQuery, type QueryClient } from '@tanstack/react-query'
import type { components, paths } from '../../../api/openapi'
import { useAuth } from '../hooks/useAuth'

const route = '/applicationList' satisfies keyof paths
type ApplicationListResponse =
  paths[typeof route]['get']['responses'][200]['content']['application/json']

export function useFetchApplicationList() {
  const {
    isAuthenticated,
    userInfo: { id, role, memberId, isHeadCoach },
  } = useAuth()
  return useQuery({
    queryKey: ['applicationList', id, role, memberId],
    enabled: isAuthenticated && (role === 'ADMIN_ROLE' || isHeadCoach),
    queryFn: async ({ signal }) => {
      const { data } = await apiClient.get<ApplicationListResponse>(`/api${route}`, { signal })
      return data
    },
  })
}

type WriteResult = components['responses']['ApplicationWrite']['content']['application/json']

export function createApplication(input: components['schemas']['ApplicationCreate']) {
  return apiClient.put<WriteResult>(`/api${route}`, input)
}

export function updateApplication(id: number, input: components['schemas']['ApplicationEdit']) {
  return apiClient.post<WriteResult>(`/api${route}/${id}`, input)
}

export function deleteApplication(id: number) {
  return apiClient.delete<WriteResult>(`/api${route}/${id}`)
}

export function acceptApplication(id: number) {
  return apiClient.post<WriteResult>(`/api${route}/${id}/accept`)
}

export function invalidateApplicationLists(client: QueryClient, eventId: number) {
  return Promise.all([
    client.invalidateQueries({ queryKey: ['applicationList'] }),
    client.invalidateQueries({ queryKey: ['event', eventId, 'eventApplication'] }),
  ])
}

export function invalidateAcceptedApplication(client: QueryClient, eventId: number) {
  return Promise.all([
    client.invalidateQueries({ queryKey: ['applicationList'] }),
    client.invalidateQueries({ queryKey: ['event', eventId] }),
  ])
}
