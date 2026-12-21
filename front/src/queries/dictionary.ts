import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type {
  BaseItem,
  BaseHouseItem,
  BaseHouseRoomItem,
  CityItem,
  ContractorItem,
  DictionaryItem,
  LaboratoryItem,
  LaboratoryRouteItem,
  RegionItem,
  RouteItem,
  SummitItem,
  TrainingProgramItem,
} from '../types/api'

// Generic dictionary
export function useFetchDictionaryByName<T = DictionaryItem>({
  dictionaryName,
  returnType,
}: {
  dictionaryName: string
  returnType: string
}) {
  return useQuery({
    queryKey: [dictionaryName, returnType],
    queryFn: async (): Promise<T[]> => {
      const { data } = await apiClient.get<T[]>(`/api/${dictionaryName}?returnType=${returnType}`)
      return data
    },
  })
}

export function useFetchDictionaryByNameAndParentId(dictionaryName: string, parentId: number) {
  return useQuery({
    queryKey: [dictionaryName],
    queryFn: async (): Promise<DictionaryItem[]> => {
      const { data } = await apiClient.get<DictionaryItem[]>(
        `/api/${dictionaryName}?parentId=${parentId}`,
      )
      return data
    },
  })
}

// Region
export function useFetchRegionDictionaryList() {
  return useQuery({
    queryKey: ['regionDictionary'],
    queryFn: async (): Promise<RegionItem[]> => {
      const { data } = await apiClient.get<RegionItem[]>(`/api/regionDictionary`)
      return data
    },
  })
}

// District (raion)
export function useFetchDistrictDictionaryList() {
  return useQuery({
    queryKey: ['districtDictionary'],
    queryFn: async (): Promise<DictionaryItem[]> => {
      const { data } = await apiClient.get<DictionaryItem[]>(`/api/districtDictionary`)
      return data
    },
  })
}

// Summit (mount)
export function useFetchSummitDictionaryList() {
  return useQuery({
    queryKey: ['summitDictionary'],
    queryFn: async (): Promise<SummitItem[]> => {
      const { data } = await apiClient.get<SummitItem[]>(`/api/summitDictionary`)
      return data
    },
  })
}

// Route
export function useFetchRouteDictionaryList() {
  return useQuery({
    queryKey: ['routeDictionary'],
    queryFn: async (): Promise<RouteItem[]> => {
      const { data } = await apiClient.get<RouteItem[]>(`/api/routeDictionary`)
      return data
    },
  })
}

// Laboratory
export function useFetchLaboratoryDictionaryList() {
  return useQuery({
    queryKey: ['laboratoryDictionary'],
    queryFn: async (): Promise<LaboratoryItem[]> => {
      const { data } = await apiClient.get<LaboratoryItem[]>(`/api/laboratoryDictionary`)
      return data
    },
  })
}

export function useFetchLaboratoryByName(name: string) {
  return useQuery({
    queryKey: ['laboratoryByName', name],
    queryFn: async (): Promise<LaboratoryItem> => {
      const { data } = await apiClient.get<LaboratoryItem>(
        `/api/laboratoryDictionaryByName?name=${name}`,
      )
      return data
    },
  })
}

export function useFetchLaboratoryRouteDictionaryList({
  laboratoryId,
}: {
  laboratoryId: number | undefined | null
}) {
  return useQuery({
    queryKey: ['laboratoryRouteDictionary', laboratoryId],
    queryFn: async (): Promise<LaboratoryRouteItem[]> => {
      if (!laboratoryId) return []
      const { data } = await apiClient.get<LaboratoryRouteItem[]>(
        `/api/laboratoryRouteDictionary/${laboratoryId}`,
      )
      return data
    },
  })
}

export function useFetchLaboratoryForEvent({ eventId }: { eventId: number }) {
  return useQuery({
    queryKey: ['laboratoryDictionary'],
    queryFn: async (): Promise<LaboratoryItem[]> => {
      const { data } = await apiClient.get<LaboratoryItem[]>(
        `/api/laboratoryDictionaryForEvent/${eventId}`,
      )
      return data
    },
  })
}

// Contractor
export function useFetchContractorDictionaryList() {
  return useQuery({
    queryKey: ['contractorDictionary'],
    queryFn: async (): Promise<ContractorItem[]> => {
      const { data } = await apiClient.get<ContractorItem[]>(`/api/contractorDictionary`)
      return data
    },
  })
}

export function useFetchContractorByBaseIdDictionaryList(baseId: number) {
  return useQuery({
    queryKey: ['contractorDictionary', 'baseId', baseId],
    queryFn: async (): Promise<ContractorItem[]> => {
      const { data } = await apiClient.get<ContractorItem[]>(
        `/api/contractorDictionary?baseId=${baseId}`,
      )
      return data
    },
  })
}

// Base
export function useFetchBaseDictionaryList() {
  return useQuery({
    queryKey: ['baseDictionary'],
    queryFn: async (): Promise<BaseItem[]> => {
      const { data } = await apiClient.get<BaseItem[]>(`/api/baseDictionary`)
      return data
    },
  })
}

export function useFetchBaseHouseDictionaryList(baseId: number | undefined | null) {
  return useQuery({
    queryKey: ['baseHouseDictionary', baseId],
    queryFn: async (): Promise<BaseHouseItem[]> => {
      if (!baseId) return []
      const { data } = await apiClient.get<BaseHouseItem[]>(`/api/baseHouseDictionary/${baseId}`)
      return data
    },
  })
}

export function useFetchBaseHouseRoomDictionaryList(baseHouseId: number | undefined | null) {
  return useQuery({
    queryKey: ['baseHouseRoomDictionary', baseHouseId],
    queryFn: async (): Promise<BaseHouseRoomItem[]> => {
      if (!baseHouseId) return []
      const { data } = await apiClient.get<BaseHouseRoomItem[]>(
        `/api/baseHouseRoomDictionary/${baseHouseId}`,
      )
      return data
    },
  })
}

// City
export function useFetchCityDictionaryList() {
  return useQuery({
    queryKey: ['cityDictionary'],
    queryFn: async (): Promise<CityItem[]> => {
      const { data } = await apiClient.get<CityItem[]>(`/api/cityDictionary`)
      return data
    },
  })
}

// Training program
export function useFetchTrainingProgram() {
  return useQuery({
    queryKey: ['trainingProgram'],
    queryFn: async (): Promise<TrainingProgramItem[]> => {
      const { data } = await apiClient.get<TrainingProgramItem[]>(`/api/trainingProgram`)
      return data
    },
  })
}

// External
export function useExternalFetchBase(id: string) {
  return useQuery({
    queryKey: ['external', 'baseDictionary', id],
    queryFn: async (): Promise<BaseItem> => {
      const { data } = await apiClient.get<BaseItem>(`/api/external/baseDictionary/${id}`)
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}
