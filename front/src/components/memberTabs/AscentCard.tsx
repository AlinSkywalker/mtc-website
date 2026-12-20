import type { MemberAscentItem } from '../../types/api'
import { dateLabel, panel } from '../publicEvent/shared'
import { Grade } from './AscentGrade'
import { Times } from './AscentTimes'

export function AscentCard({ row }: { row: MemberAscentItem }) {
  const role = [row.asc_typ, row.asc_kolu != null ? `${row.asc_kolu} чел.` : null]
    .filter(Boolean)
    .join(' · ')
  const details = [
    ['Дата', dateLabel(row.asc_date)],
    ['Мероприятие', row.event_name],
    ['Роль и группа', role],
    ['Руководитель', row.asc_ruk],
  ]
  return (
    <li className={`${panel} grid gap-2.5 p-3.5`}>
      <div>
        <div className='flex items-start justify-between gap-2'>
          <h3 className='text-[17px] leading-[22px] font-semibold'>{row.mount_name || '—'}</h3>
          <Grade code={row.rout_comp} />
        </div>
        <p className='mt-[3px] text-sm leading-[19px] text-muted-foreground'>
          {row.rout_name || '—'}
        </p>
      </div>
      <dl className='grid grid-cols-[2fr_3fr] gap-x-2 gap-y-[7px] rounded-md bg-background px-2.5 py-2'>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className='text-xs text-muted-foreground'>{label}</dt>
            <dd className='mt-px text-[13px] leading-[18px] font-medium'>{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <Times row={row} />
    </li>
  )
}
