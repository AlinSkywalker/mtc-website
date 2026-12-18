import { Link } from 'react-router-dom'
import { useFetchMemberEvent, useFetchMemberLabaAscentList } from '../../queries/member'
import { dateLabel, panel } from '../publicEvent/shared'
import { Records } from './ProfileRecords'

const badge = 'shrink-0 rounded-[5px] px-2 py-[3px] text-[13px] leading-[18px] font-semibold'
const neutral = 'bg-[#eaf0f5] text-[#34445a]'
const card = panel + ' flex min-w-0 flex-col gap-2.5 px-4 py-[13px]'
const heading = 'text-[17px] leading-6 font-semibold'

function gradeStyle(value: string) {
  switch (value.toLowerCase()) {
    case 'уверенно':
      return 'bg-[#e6f3eb] text-[#226049]'
    case 'не уверено':
    case 'не уверенно':
    case 'неуверенно':
      return 'bg-[#fff1e3] text-[#85460e]'
    default:
      return neutral
  }
}

export function ProfileTraining({ memberId }: { memberId: number }) {
  const query = useFetchMemberLabaAscentList(memberId)
  return (
    <Records kind='training' query={query}>
      {query.data?.map((row) => {
        const grade = String(row.ascent_belay ?? '').trim() || '—'
        return (
          <li key={row.id} className={card}>
            <div className='flex items-start justify-between gap-2.5'>
              <h3 className={heading}>{row.labatr_name || '—'}</h3>
              <span className={`${badge} ${neutral}`}>{row.labatr_sl || '—'}</span>
            </div>
            <div className='flex justify-between gap-2.5 text-muted-foreground'>
              <span>{row.laba_name || '—'}</span>
              <span className='shrink-0 text-[13px]'>{dateLabel(row.ascent_date)}</span>
            </div>
            <div className='flex items-center gap-2 border-t border-[#e3e8ed] pt-2.5'>
              <span className='text-xs font-semibold text-muted-foreground'>Оценка</span>
              <span className={`${badge} ${gradeStyle(grade)}`}>{grade}</span>
            </div>
          </li>
        )
      })}
    </Records>
  )
}

export function ProfileEvents({ memberId }: { memberId: number }) {
  const query = useFetchMemberEvent(memberId)
  return (
    <Records kind='events' query={query}>
      {query.data?.map((event) => (
        <li key={event.id} className='min-w-0'>
          <Link className={`${card} h-full hover:border-primary`} to={`/event/${event.id}`}>
            <div className='flex flex-col gap-1'>
              <h3 className={heading}>{event.event_name}</h3>
              <p className='truncate text-muted-foreground' title={event.event_desc}>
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
