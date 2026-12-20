import type { MemberAscentItem } from '../../types/api'
import { dateLabel, panel } from '../publicEvent/shared'
import { Grade } from './AscentGrade'
import { Times } from './AscentTimes'

export function DesktopAscentCard({ row }: { row: MemberAscentItem }) {
  const details = [
    ['Руководитель', row.asc_ruk],
    ['Роль', row.asc_typ],
    ['Мероприятие', row.event_name],
    ['Участников', row.asc_kolu],
  ] as const
  return (
    <li className={`${panel} flex min-w-0 flex-col gap-2.5 px-4 py-3.5`}>
      <div>
        <div className='flex min-h-7 items-center gap-2'>
          <h3 className='text-[17px] leading-6 font-semibold'>{row.mount_name || '—'}</h3>
          <Grade code={row.rout_comp} />
          <span className='ml-auto shrink-0 text-[13px] text-muted-foreground'>
            {dateLabel(row.asc_date)}
          </span>
        </div>
        <p className='mt-[3px] whitespace-pre-line'>{row.rout_name || '—'}</p>
      </div>
      <dl className='grid grid-cols-[minmax(0,1fr)_164px] gap-x-4 gap-y-1 border-t border-[#e3e8ed] pt-2.5'>
        {details.map(([label, value]) => (
          <div key={label} className='grid grid-cols-[94px_minmax(0,1fr)] gap-1.5'>
            <dt className='text-xs leading-5 font-semibold text-muted-foreground'>{label}</dt>
            <dd>{value ?? '—'}</dd>
          </div>
        ))}
      </dl>
      <Times row={row} />
    </li>
  )
}
