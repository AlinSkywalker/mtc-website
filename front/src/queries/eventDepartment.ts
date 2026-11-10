import apiClient from '../api/api'
import { useQuery } from '@tanstack/react-query'
import type {
  DepartmentItem,
  DepartmentMemberItem,
  DepartPlanItem,
  DepartPlanJournalItem,
} from '../types/api'

export function useFetchEventDepartmentList(eventId: number) {
  return useQuery({
    queryKey: ['event', eventId, 'department'],
    queryFn: async (): Promise<DepartmentItem[]> => {
      const { data } = await apiClient.get(`/api/eventList/${eventId}/department`)
      return data
    },
  })
}

export function useFetchEventDepartmentWithPlanAtDateList(eventId: number, date: string) {
  return useQuery({
    queryKey: ['event', eventId, 'departmentsWithPlan', date],
    queryFn: async (): Promise<unknown[]> => {
      const { data } = await apiClient.get(
        `/api/eventList/${eventId}/departments/departmentWithPlan/${date}`,
      )
      return data
    },
  })
}

export function useFetchEventDepartmentById(
  eventId: number | undefined | null,
  departmentId: number | undefined | null,
) {
  return useQuery({
    queryKey: ['event', eventId, 'department', departmentId],
    queryFn: async (): Promise<DepartmentItem[]> => {
      if (!eventId || !departmentId) return []
      const { data } = await apiClient.get(`/api/eventList/${eventId}/department/${departmentId}`)
      return data
    },
  })
}

export function useFetchEventDepartmentMemberList({
  eventId,
  departmentId,
  selectedDate,
}: {
  eventId: number | undefined | null
  departmentId: number | undefined | null
  selectedDate: string | undefined | null
}) {
  let fetchUrl = `/api/eventList/${eventId}/department/${departmentId}/member`
  if (selectedDate) {
    fetchUrl += `?selectedDate=${selectedDate}`
  }
  return useQuery({
    queryKey: ['event', eventId, 'department', departmentId, 'member', selectedDate],
    queryFn: async (): Promise<DepartmentMemberItem[]> => {
      if (!eventId || !departmentId || !selectedDate) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}

export function useFetchEventMemberDepartmentList({
  eventId,
  memberId,
}: {
  eventId: number | undefined | null
  memberId: number | undefined | null
}) {
  let fetchUrl = `/api/eventList/${eventId}/member/${memberId}/departmentByDate`
  return useQuery({
    queryKey: ['event', eventId, 'member', memberId, 'departmentByDate'],
    queryFn: async (): Promise<DepartmentItem[]> => {
      if (!eventId || !memberId) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}

export function useFetchEventMemberListForDepartment({
  eventId,
  departmentId,
  selectedDate,
}: {
  eventId: number | undefined | null
  departmentId: number | undefined | null
  selectedDate?: string | undefined | null
}) {
  let fetchUrl = `/api/eventList/${eventId}/memberForDepartment/${departmentId}`
  if (selectedDate) {
    fetchUrl += `?selectedDate=${selectedDate}`
  }
  return useQuery({
    queryKey: ['event', eventId, 'memberForDepartment', departmentId],
    queryFn: async (): Promise<DepartmentMemberItem[]> => {
      if (!eventId || !departmentId) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}

export function useFetchEventDepartmentListForMember({
  eventId,
  memberId,
  selectedDate = '',
}: {
  eventId: number | undefined | null
  memberId: number | undefined | null
  selectedDate?: string
}) {
  let fetchUrl = `/api/eventList/${eventId}/departmentForMember/${memberId}`
  if (selectedDate) {
    fetchUrl += `?selectedDate=${selectedDate}`
  }
  return useQuery({
    queryKey: ['event', eventId, 'departmentForMember', memberId],
    queryFn: async (): Promise<DepartmentItem[]> => {
      if (!eventId || !memberId) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}

export function useFetchEventDepartmentPlanList(
  eventId: number | undefined | null,
  departmentId: number | undefined | null,
) {
  let fetchUrl = `/api/eventList/${eventId}/department/${departmentId}/plan`
  return useQuery({
    queryKey: ['event', eventId, 'department', departmentId, 'plan'],
    queryFn: async (): Promise<DepartPlanItem[]> => {
      if (!eventId || !departmentId) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}

export function useFetchEventAllDepartmentPlanList(eventId: number | undefined | null) {
  let fetchUrl = `/api/eventList/${eventId}/departments/allDepartmentPlan`
  return useQuery({
    queryKey: ['event', eventId, 'department', 'allDepartmentPlan'],
    queryFn: async (): Promise<DepartPlanItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}

export function useFetchEventAllDepartmentMembersList(eventId: number | undefined | null) {
  let fetchUrl = `/api/eventList/${eventId}/departments/allDepartmentMembers`
  return useQuery({
    queryKey: ['event', eventId, 'department', 'allDepartmentMembers'],
    queryFn: async (): Promise<DepartmentMemberItem[]> => {
      if (!eventId) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}

export function useFetchEventAllDepartmentPlanJournalList(
  eventId: number | undefined | null,
  date: string | undefined | null,
) {
  let fetchUrl = `/api/eventList/${eventId}/departments/allDepartmentPlanJournal/${date}`
  return useQuery({
    queryKey: ['event', eventId, 'department', 'allDepartmentPlanJournal', date],
    queryFn: async (): Promise<DepartPlanJournalItem[]> => {
      if (!eventId || !date) return []
      const { data } = await apiClient.get(fetchUrl)
      return data
    },
  })
}
