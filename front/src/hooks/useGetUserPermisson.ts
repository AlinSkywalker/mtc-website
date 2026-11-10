import { useFetchEvent } from '../queries/event'
import { useFetchEventDepartmentById } from '../queries/eventDepartment'
import { useAuth } from './useAuth'

interface EventData {
  event_st?: number
  event_ob?: number
}

interface EventDepartmentData {
  depart_inst?: number
}

export const useGetUserEventPermisson = (eventId: number) => {
  const { data } = useFetchEvent(eventId)
  const {
    userInfo: { memberId: currentUserId },
  } = useAuth()
  const event = data as EventData | undefined
  const isCurrentMemberST = event?.event_st === currentUserId
  const isCurrentMemberOB = event?.event_ob === currentUserId

  return { isCurrentMemberST, isCurrentMemberOB }
}

export const useGetUserDepartmentPermisson = (eventId: number, deptId: number) => {
  const { data } = useFetchEventDepartmentById(eventId, deptId)
  const {
    userInfo: { memberId: currentUserId },
  } = useAuth()
  const dept = (data as EventDepartmentData | undefined) ?? (data as unknown as EventDepartmentData[])
  const departmentData = Array.isArray(dept) ? dept[0] : dept
  const isCurrentMemberInstructor = departmentData?.depart_inst === currentUserId
  return { isCurrentMemberInstructor }
}
