import apiClient from '../api/api'
import type {
  EventItem,
  MemberAscentItem,
  MemberItem,
  MemberExamItem,
  MemberLabaAscentItem,
  MemberSportCategoryItem,
  EquipmentItem,
  MemberAscentChartDataPoint,
} from '../types/api'
import { useQuery } from '@tanstack/react-query'
import { parseISO } from 'date-fns'

export interface FetchMemberListParams {
  possibleRole?: string
  eventId?: number
}

export function useFetchMemberList(params?: FetchMemberListParams) {
  let queryUrl = `/api/memberList`
  if (params?.possibleRole) queryUrl = `/api/memberList?possibleRole=${params?.possibleRole}`
  else if (params?.eventId) queryUrl = `/api/memberList?eventId=${params?.eventId}`
  return useQuery({
    queryKey: ['memberList', params?.possibleRole],
    queryFn: async (): Promise<MemberItem[]> => {
      const { data } = await apiClient.get(queryUrl)
      return data
    },
  })
}

export function useFetchMember(id: number | undefined | null) {
  return useQuery({
    queryKey: ['member', id],
    queryFn: async (): Promise<MemberItem> => {
      if (!id) return {} as MemberItem
      const { data } = await apiClient.get(`/api/memberList/${id}`)
      return {
        ...data,
        date_birth: data.date_birth ? parseISO(data.date_birth) : null,
        date_razr: data.date_razr ? parseISO(data.date_razr) : null,
        date_zeton: data.date_zeton ? parseISO(data.date_zeton) : null,
        date_instr: data.date_instr ? parseISO(data.date_instr) : null,
        last_payment_date: data.last_payment_date ? parseISO(data.last_payment_date) : null,
      }
    },
  })
}

export function useFetchMemberExamList(id: number | undefined | null) {
  return useQuery({
    queryKey: ['member', id, 'exam'],
    queryFn: async (): Promise<MemberExamItem[]> => {
      if (!id) return []
      const { data } = await apiClient.get(`/api/memberList/${id}/exam`)
      return data
    },
  })
}

export function useFetchMemberAscentList(id: number | undefined | null) {
  return useQuery({
    queryKey: ['member', id, 'ascent'],
    queryFn: async (): Promise<MemberAscentItem[]> => {
      if (!id) return []
      const { data } = await apiClient.get(`/api/memberList/${id}/ascent`)
      return data
    },
  })
}

export function useFetchMemberEvent(id: number | undefined | null) {
  return useQuery({
    queryKey: ['member', id, 'events'],
    queryFn: async (): Promise<EventItem[]> => {
      if (!id) return []
      const { data } = await apiClient.get(`/api/memberList/${id}/events`)
      return data.map((item: EventItem) => ({
        ...item,
        event_start: parseISO(item.event_start),
        event_finish: parseISO(item.event_finish),
      }))
    },
  })
}

export function useFetchMemberSportCategoryList(id: number | undefined | null) {
  return useQuery({
    queryKey: ['member', id, 'sportCategory'],
    queryFn: async (): Promise<MemberSportCategoryItem[]> => {
      if (!id) return []
      const { data } = await apiClient.get(`/api/memberList/${id}/sportCategory`)
      return data
    },
  })
}

export function useFetchMemberLabaAscentList(id: number | undefined | null) {
  return useQuery({
    queryKey: ['member', id, 'labaAscent'],
    queryFn: async (): Promise<MemberLabaAscentItem[]> => {
      if (!id) return []
      const { data } = await apiClient.get(`/api/memberList/${id}/labaAscent`)
      return data
    },
  })
}

export function useFetchMemberEquipmentList(id: number | undefined | null) {
  return useQuery({
    queryKey: ['member', id, 'equipment'],
    queryFn: async (): Promise<EquipmentItem[]> => {
      if (!id) return []
      const { data } = await apiClient.get(`/api/memberList/${id}/equipment`)
      return data
    },
  })
}

export function useExternalFetchMember(id: number) {
  return useQuery({
    queryKey: ['external', 'member', id],
    queryFn: async (): Promise<MemberItem> => {
      const { data } = await apiClient.get(`/api/external/memberList/${id}`)
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}

export interface AscentChartParams {
  dateFrom?: string | null
  dateTo?: string | null
}

export function useFetchMemberAscentChartList(id: number, params?: AscentChartParams) {
  let queryUrl = `/api/memberList/${id}/ascentChart`
  if (params?.dateFrom || params?.dateTo) {
    const searchParams = new URLSearchParams()
    if (params.dateFrom) searchParams.set('date_from', params.dateFrom)
    if (params.dateTo) searchParams.set('date_to', params.dateTo)
    queryUrl += `?${searchParams.toString()}`
  }
  return useQuery({
    queryKey: ['member', id, 'ascentChart', params],
    queryFn: async (): Promise<MemberAscentChartDataPoint[]> => {
      const { data } = await apiClient.get(queryUrl)
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}
