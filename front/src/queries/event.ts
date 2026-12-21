import apiClient from '../api/api'
import { useQuery, type QueryClient } from '@tanstack/react-query'
import { parseISO } from 'date-fns'
import { useAuth } from '../hooks/useAuth'
import type {
  EventApplicationItem,
  EventContractorServiceItem,
  EventEquipmentItem,
  EventFileItem,
  EventInstructionLogItem,
  EventItem,
  EventManagementStaffItem,
  EventMemberItem,
  EventSmenaItem,
  EventStatisticsItem,
  ChartDataPoint,
  EventAscentChartDataPoint,
} from '../types/api'

export function useFetchEventList(show = 'all') {
  const { userInfo } = useAuth()
  return useQuery({
    queryKey: ['eventList', show, userInfo.id],
    queryFn: async (): Promise<EventItem[]> => {
      const { data } = await apiClient.get<EventItem[]>(`/api/eventList?show=${show}`)
      return data
    },
  })
}

export interface UpcomingEvent extends EventItem {
  event_type?: string | null
  raion_name_list?: string[]
  base_names_list?: string[]
  base_id_list?: number[]
  depart_types_list?: string[]
  depart_start_dates_list?: string[]
  depart_finish_dates_list?: string[]
  depart_instructors_fio_list?: string[]
  depart_instructors_id_list?: string[]
}

export function useFetchMainPageEventList(past = false) {
  const { userInfo } = useAuth()
  return useQuery({
    queryKey: past ? ['eventList', 'past', userInfo.id] : ['mainPageEventList'],
    queryFn: async (): Promise<UpcomingEvent[]> => {
      const { data } = await apiClient.get<UpcomingEvent[]>(
        past ? '/api/eventList?show=past' : '/api/mainPageEventList',
      )
      return data
    },
  })
}

export interface EventDetails<EventDate = Date> extends EventItem<EventDate> {
  event_full_desc: string
  st: { id: number; fio: string }
  ob: { id: number; fio: string }
  doctor: { id: number; fio: string }
  raion_name_list?: string[]
}

export function useFetchEvent(id: number) {
  const { userInfo } = useAuth()
  return useQuery({
    queryKey: ['event', id, 'details', userInfo.id],
    queryFn: async (): Promise<EventDetails> => {
      const { data } = await apiClient.get<EventDetails<string> | string>(`/api/eventList/${id}`)
      if (typeof data === 'string' || !data?.id) throw new Error('Мероприятие не найдено')
      return {
        ...data,
        event_start: parseISO(data.event_start),
        event_finish: parseISO(data.event_finish),
      }
    },
    staleTime: 5 * 1000,
  })
}

export function invalidateEventManagementStaff(
  client: QueryClient,
  eventId: number | undefined | null,
) {
  return Promise.all([
    client.invalidateQueries({ queryKey: ['event', eventId, 'eventManagementStuff'] }),
    client.invalidateQueries({ queryKey: ['event', eventId, 'details'] }),
    client.invalidateQueries({ queryKey: ['eventList'] }),
    client.invalidateQueries({ queryKey: ['applicationList'] }),
  ])
}

export function useFetchEventSmenaList(eventId: number) {
  return useQuery({
    queryKey: ['event', eventId, 'smena'],
    queryFn: async (): Promise<EventSmenaItem[]> => {
      const { data } = await apiClient.get<EventSmenaItem[]>(`/api/eventList/${eventId}/smena`)
      return data
    },
  })
}

export function useFetchEventMemberList(eventId: number) {
  return useQuery({
    queryKey: ['event', eventId, 'member'],
    queryFn: async (): Promise<EventMemberItem[]> => {
      const { data } = await apiClient.get<EventMemberItem[]>(`/api/eventList/${eventId}/member`)
      return data
    },
  })
}

type EventMemberCandidate = {
  id: number
  fio: string
  alprazr?: string
  skali?: string
  ledu?: string
}

export function useFetchEventMemberCandidates(
  eventId: number,
  instructorsOnly = false,
  enabled = true,
) {
  return useQuery({
    queryKey: ['event', eventId, 'memberCandidates', instructorsOnly],
    enabled,
    retry: false,
    queryFn: async ({ signal }) => {
      const { data } = await apiClient.get<EventMemberCandidate[]>(
        `/api/eventList/${eventId}/memberCandidates`,
        {
          params: { instructorsOnly: Number(instructorsOnly) },
          signal,
          timeout: 10_000,
        },
      )
      if (!Array.isArray(data)) throw new Error('Список участников недоступен')
      return data
    },
  })
}

export function useFetchEventInstructorsList(eventId: number) {
  return useQuery({
    queryKey: ['event', eventId, 'instructors'],
    queryFn: async (): Promise<EventMemberItem[]> => {
      const { data } = await apiClient.get<EventMemberItem[]>(
        `/api/eventList/${eventId}/instructors`,
      )
      return data
    },
  })
}

export function useFetchEventFileList(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/files`
  return useQuery({
    queryKey: ['event', eventId, 'files'],
    queryFn: async (): Promise<EventFileItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventFileItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventContractorList(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/contractor`
  return useQuery({
    queryKey: ['event', eventId, 'contractor'],
    queryFn: async (): Promise<EventContractorServiceItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventContractorServiceItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchContractorForEvent({ eventId }: { eventId: number | undefined | null }) {
  const fetchUrl = `/api/eventList/${eventId}/contractorForEvent`
  return useQuery({
    queryKey: ['event', eventId, 'contractorForEvent'],
    queryFn: async (): Promise<EventContractorServiceItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventContractorServiceItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventStatistics(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/statistics`
  return useQuery({
    queryKey: ['event', eventId, 'statistics'],
    queryFn: async (): Promise<EventStatisticsItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventStatisticsItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventProtocol(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/protocol`
  return useQuery({
    queryKey: ['event', eventId, 'protocol'],
    queryFn: async (): Promise<unknown[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<unknown[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventManagementStaff(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/eventManagementStuff`
  return useQuery({
    queryKey: ['event', eventId, 'eventManagementStuff'],
    queryFn: async (): Promise<EventManagementStaffItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventManagementStaffItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventInstructionLog(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/eventInstructionLog`
  return useQuery({
    queryKey: ['event', eventId, 'eventInstructionLog'],
    queryFn: async (): Promise<EventInstructionLogItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventInstructionLogItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventApplicationList(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/eventApplication`
  return useQuery({
    queryKey: ['event', eventId, 'eventApplication'],
    queryFn: async (): Promise<EventApplicationItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventApplicationItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventEquipmentList(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/equipment`
  return useQuery({
    queryKey: ['event', eventId, 'equipment'],
    queryFn: async (): Promise<EventEquipmentItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventEquipmentItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventAscentChartData(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/ascentChart`
  return useQuery({
    queryKey: ['event', eventId, 'ascentChart'],
    queryFn: async (): Promise<EventAscentChartDataPoint[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventAscentChartDataPoint[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventMemberChartData(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/memberChart`
  return useQuery({
    queryKey: ['event', eventId, 'memberChart'],
    queryFn: async (): Promise<ChartDataPoint[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<ChartDataPoint[]>(fetchUrl)
      return data
    },
  })
}
