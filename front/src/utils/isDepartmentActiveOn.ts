import type { DepartmentItem } from '../types/api'

export function isDepartmentActiveOn(department: DepartmentItem, date: string) {
  const start = department.depart_dates?.slice(0, 10)
  const end = department.depart_datef?.slice(0, 10)
  return !!start && !!end && start <= date && date <= end
}
