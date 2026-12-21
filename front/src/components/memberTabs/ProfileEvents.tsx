import type { PublicMember } from '../../queries/publicMember'
import { Link } from 'react-router-dom'
import { useFetchMemberEvent } from '../../queries/member'
import { dateLabel } from '../publicEvent/shared'
import { Records } from './ProfileRecords'
import { card, heading } from './profileActivityStyles'

export function ProfileEvents({
  memberId,
  records,
}: {
  memberId?: number
  records?: PublicMember['events']
}) {
  const privateQuery = useFetchMemberEvent(memberId)
  const query = records ? { data: records, isLoading: false, isError: false } : privateQuery
  return (
    <Records kind='events' query={query}>
      {query.data?.map((event) => (
        <li key={event.id} className='min-w-0'>
          <Link className={`${card} h-full hover:border-primary`} to={`/event/${event.id}`}>
            <div className='flex flex-col gap-1'>
              <h3 className={heading}>{event.event_name}</h3>
              <p
                className={
                  records
                    ? 'whitespace-pre-line text-muted-foreground'
                    : 'truncate text-muted-foreground'
                }
                title={event.event_desc ?? undefined}
              >
                {event.event_desc || '—'}
              </p>
            </div>
            <dl className='mt-auto grid grid-cols-2 gap-4 border-t border-[#e3e8ed] pt-2.5'>
              <div>
                <dt className='text-xs font-semibold text-muted-foreground'>Дата начала</dt>
                <dd className='mt-0.5'>{dateLabel(event.event_start)}</dd>
              </div>
              <div>
                <dt className='text-xs font-semibold text-muted-foreground'>Дата окончания</dt>
                <dd className='mt-0.5'>{dateLabel(event.event_finish)}</dd>
              </div>
            </dl>
          </Link>
        </li>
      ))}
    </Records>
  )
}
