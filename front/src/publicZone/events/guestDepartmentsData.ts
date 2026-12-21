import type { UpcomingEvent } from '../../queries/event'

export function getGuestDepartments(event: UpcomingEvent) {
  const occurrences = new Map<string, number>()

  return (event.depart_types_list ?? []).map((type, index) => {
    const start = event.depart_start_dates_list?.[index]
    const finish = event.depart_finish_dates_list?.[index]
    const instructor = event.depart_instructors_fio_list?.[index]
    const instructorId = Number(event.depart_instructors_id_list?.[index])
    const identity = JSON.stringify([type, start, finish, instructorId, instructor])
    const occurrence = (occurrences.get(identity) ?? 0) + 1
    occurrences.set(identity, occurrence)

    return {
      key: identity + ':' + occurrence,
      index,
      type,
      start,
      finish,
      instructor,
      instructorId,
    }
  })
}
