import type { PublicMember } from '../../queries/publicMember'
import { useFetchMemberLabaAscentList } from '../../queries/member'
import { dateLabel } from '../publicEvent/shared'
import { Records } from './ProfileRecords'
import { card, heading } from './profileActivityStyles'

const badge = 'shrink-0 rounded-[5px] px-2 py-[3px] text-[13px] leading-[18px] font-semibold'

const neutral = 'bg-[#eaf0f5] text-[#34445a]'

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

export function ProfileTraining({
  memberId,
  records,
}: {
  memberId?: number
  records?: PublicMember['training']
}) {
  const privateQuery = useFetchMemberLabaAscentList(memberId)
  const query = records ? { data: records, isLoading: false, isError: false } : privateQuery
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
