import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type { CompanyDataItem } from '../types/api'

export function useFetchCompanyData() {
  return useQuery({
    queryKey: ['companyData'],
    queryFn: async (): Promise<CompanyDataItem> => {
      const { data } = await apiClient.get<CompanyDataItem>('/api/companyData/')
      return data
    },
  })
}
