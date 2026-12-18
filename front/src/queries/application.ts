import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { components, paths } from '../../../api/openapi'

const route = '/applicationList' satisfies keyof paths
type ApplicationListResponse = paths[typeof route]['get']['responses'][200]['content']['application/json']

export function useFetchApplicationList() {
  return useQuery({
    queryKey: ['applicationList'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApplicationListResponse>(`/api${route}`)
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
