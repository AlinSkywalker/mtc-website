import { useFetchEvent } from '../queries/event'
import { useFetchEventDepartmentById } from '../queries/eventDepartment'
import { useAuth } from './useAuth'

export const useGetUserEventPermisson = (eventId: number) => {
  const { data: event } = useFetchEvent(eventId)
  const {
    userInfo: { memberId: currentUserId },
  } = useAuth()
  const isCurrentMemberST = event?.isHeadCoach === true
  const isCurrentMemberOB = event?.event_ob === currentUserId

  return { isCurrentMemberST, isCurrentMemberOB }
}

export const useGetUserDepartmentPermisson = (eventId: number, deptId: number) => {
  const { data } = useFetchEventDepartmentById(eventId, deptId)
  const {
    userInfo: { memberId: currentUserId },
  } = useAuth()
  const isCurrentMemberInstructor = data?.depart_inst === currentUserId
  return { isCurrentMemberInstructor }
}
