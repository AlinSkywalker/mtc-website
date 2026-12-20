import { useFetchApplicationList } from '../queries/application'
import { Indicator } from './ApplicationStatusDot'

export function PendingApplications() {
  const { data } = useFetchApplicationList()
  return data?.some((item) => !item.accepted) ? (
    <Indicator label='Есть непринятые заявки на мероприятия' />
  ) : null
}
