import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type {
  EventBaseHouseItem,
  EventBaseHouseRoomItem,
  EventBaseItem,
  EventFullBaseItem,
  EventMemberInRoomItem,
} from '../types/api'

export function useFetchEventBaseList(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/eventBase`
  return useQuery({
    queryKey: ['event', eventId, 'eventBase'],
    queryFn: async (): Promise<EventBaseItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventBaseItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchBaseForEvent({ eventId }: { eventId: number | undefined | null }) {
  const fetchUrl = `/api/eventList/${eventId}/baseForEvent`
  return useQuery({
    queryKey: ['event', eventId, 'baseForEvent'],
    queryFn: async (): Promise<EventBaseItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventBaseItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventBaseHouseRoomList(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/baseHouseRoom`
  return useQuery({
    queryKey: ['event', eventId, 'baseHouseRoom'],
    queryFn: async (): Promise<EventBaseHouseRoomItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventBaseHouseRoomItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchBaseHouseForEvent({ eventId }: { eventId: number | undefined | null }) {
  const fetchUrl = `/api/eventList/${eventId}/baseHouseForEvent`
  return useQuery({
    queryKey: ['event', eventId, 'baseHouseForEvent'],
    queryFn: async (): Promise<EventBaseHouseItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventBaseHouseItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchBaseHouseRoomForEvent({
  eventId,
  houseId,
}: {
  eventId: number | undefined | null
  houseId?: string | number
}) {
  let fetchUrl = `/api/eventList/${eventId}/baseHouseRoomForEvent`
  if (houseId) fetchUrl += `?houseId=${houseId}`
  return useQuery({
    queryKey: ['event', eventId, 'baseHouseRoomForEvent', houseId],
    queryFn: async (): Promise<EventBaseHouseRoomItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventBaseHouseRoomItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventBaseHouseRoomMemberList(
  eventId: number | undefined | null,
  selectedBaseRoom: number | undefined | null,
) {
  const fetchUrl = `/api/eventList/${eventId}/baseHouseRoom/${selectedBaseRoom}/member`
  return useQuery({
    queryKey: ['event', eventId, 'baseHouseRoomMember', selectedBaseRoom],
    queryFn: async (): Promise<EventMemberInRoomItem[]> => {
      if (!eventId || !selectedBaseRoom) return []
      const { data } = await apiClient.get<EventMemberInRoomItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchMemberForEventRoom({
  eventId,
  selectedBaseRoom,
}: {
  eventId: number | undefined | null
  selectedBaseRoom: number | undefined | null
}) {
  const fetchUrl = `/api/eventList/${eventId}/memberForEventRoom/${selectedBaseRoom}`
  return useQuery({
    queryKey: ['event', eventId, 'memberForEventRoom', selectedBaseRoom],
    queryFn: async (): Promise<EventMemberInRoomItem[]> => {
      if (!eventId || !selectedBaseRoom) return []
      const { data } = await apiClient.get<EventMemberInRoomItem[]>(fetchUrl)
      return data
    },
  })
}

export function useFetchEventFullBase(eventId: number | undefined | null) {
  const fetchUrl = `/api/eventList/${eventId}/fullBase`
  return useQuery({
    queryKey: ['event', eventId, 'fullBase'],
    queryFn: async (): Promise<EventFullBaseItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get<EventFullBaseItem[]>(fetchUrl)
      return data
    },
  })
}
