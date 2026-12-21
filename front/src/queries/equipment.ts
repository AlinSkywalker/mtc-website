import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/api'
import type {
  EquipmentTemplateEquipItem,
  EquipmentTemplateItem,
  EquipmentTypeItem,
  StorageItem,
} from '../types/api'

export function useFetchStorageList() {
  return useQuery({
    queryKey: ['dictionary', 'storage'],
    queryFn: async (): Promise<StorageItem[]> => {
      const { data } = await apiClient.get<StorageItem[]>(`/api/dictionary/storage`)
      return data
    },
  })
}

export function useFetchEquipmentTypeList() {
  return useQuery({
    queryKey: ['dictionary', 'equipmentType'],
    queryFn: async (): Promise<EquipmentTypeItem[]> => {
      const { data } = await apiClient.get<EquipmentTypeItem[]>(`/api/dictionary/equipmentType`)
      return data
    },
  })
}

export function useFetchEquipmentTemplate() {
  return useQuery({
    queryKey: ['equipmentTemplate'],
    queryFn: async (): Promise<EquipmentTemplateItem[]> => {
      const { data } = await apiClient.get<EquipmentTemplateItem[]>(
        `/api/dictionary/equipmentTemplate`,
      )
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useFetchEquipmentTemplateEquip(templateId: number | undefined | null) {
  return useQuery({
    queryKey: ['equipmentTemplateEquipDictionary', templateId],
    queryFn: async (): Promise<EquipmentTemplateEquipItem[]> => {
      if (!templateId) return []
      const { data } = await apiClient.get<EquipmentTemplateEquipItem[]>(
        `/api/dictionary/equipmentTemplate/${templateId}/equip`,
      )
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}
