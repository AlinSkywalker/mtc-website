import { useMemo } from 'react'
import { eachDayOfInterval, format, parseISO } from 'date-fns'
import { useFetchEventMemberList } from '../../../queries/event'
import {
  useFetchEventAllDepartmentMembersList,
  useFetchEventDepartmentList,
} from '../../../queries/eventDepartment'
import type { DepartmentItem } from '../../../types/api'

export type Day = { date: string; department?: DepartmentItem }
export type Participant = { id: number; name: string; days: Day[]; assigned: number }

export function departmentName(department: DepartmentItem) {
  return (
    [department.depart_tip, department.depart_name].filter(Boolean).join(' ') ||
    `Отделение №${department.id}`
  )
}

export function worksOn(department: DepartmentItem, date: string) {
  const start = department.depart_dates?.slice(0, 10)
  const end = department.depart_datef?.slice(0, 10)
  return !!start && !!end && start <= date && date <= end
}

export function useDistribution(eventId: number) {
  const members = useFetchEventMemberList(eventId)
  const assignments = useFetchEventAllDepartmentMembersList(eventId)
  const departments = useFetchEventDepartmentList(eventId)
  const participants = useMemo(() => {
    if (!members.data || !assignments.data || !departments.data) return undefined
    const byId = new Map(departments.data.map((department) => [department.id, department]))
    const byDay = new Map(
      assignments.data.map((row) => [
        `${row.membd_memb}/${row.membd_date?.slice(0, 10)}`,
        byId.get(row.membd_dep ?? 0),
      ]),
    )
    return members.data.map((member): Participant => {
      const start = member.eventmemb_dates?.slice(0, 10)
      const end = member.eventmemb_datef?.slice(0, 10)
      const days =
        start && end && start <= end
          ? eachDayOfInterval({ start: parseISO(start), end: parseISO(end) }).map((day) => {
              const date = format(day, 'yyyy-MM-dd')
              return { date, department: byDay.get(`${member.id}/${date}`) }
            })
          : []
      return {
        id: member.id,
        name: member.fio || `Участник №${member.id}`,
        days,
        assigned: days.filter((day) => day.department).length,
      }
    })
  }, [members.data, assignments.data, departments.data])

  return {
    participants,
    departments: departments.data ?? [],
    loading: members.isLoading || assignments.isLoading || departments.isLoading,
    error: members.isError || assignments.isError || departments.isError,
    retry: () =>
      void Promise.all([members.refetch(), assignments.refetch(), departments.refetch()]),
  }
}
