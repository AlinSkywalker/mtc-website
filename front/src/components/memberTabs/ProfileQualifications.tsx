import type { ReactNode } from 'react'
import { useFetchMemberExamList, useFetchMemberSportCategoryList } from '../../queries/member'
import type { MemberSportCategoryItem } from '../../types/api'
import { dateLabel, panel } from '../publicEvent/shared'

import { Records } from './ProfileRecords'
const caption = 'text-xs leading-[17px] font-semibold text-muted-foreground'
const card = panel + ' flex min-w-0 flex-col gap-3 px-4 py-[15px] md:py-4'
const heading = 'text-[17px] leading-6 font-semibold'

function Details({ fields }: { fields: [string, ReactNode][] }) {
  return (
    <dl className='grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#e3e8ed] pt-3'>
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt className={caption}>{label}</dt>
          <dd className={`mt-px ${!value || value === '—' ? 'text-muted-foreground' : ''}`}>
            {value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function ProfileExams({ memberId }: { memberId: number }) {
  const query = useFetchMemberExamList(memberId)
  return (
    <Records kind='exam' query={query}>
      {query.data?.map((exam) => (
        <li key={exam.id} className={card}>
          <div className='flex items-start justify-between gap-2.5'>
            <h3 className={heading}>{exam.zach_name || 'Зачёт'}</h3>
            <span className='shrink-0 rounded-[5px] bg-[#fff4ec] px-[9px] py-1 text-[13px] leading-[18px] font-semibold text-[#ac4100]'>
              Оценка {exam.zach_grade || '—'}
            </span>
          </div>
          <p className='flex items-center gap-[7px]'>
            <span className={caption}>Дата зачёта</span>
            {dateLabel(exam.zach_date)}
          </p>
          <Details
            fields={[
              ['Экзаменатор 1', exam.zach_e1],
              ['Экзаменатор 2', exam.zach_e2],
            ]}
          />
          {exam.zach_note?.trim() && (
            <p className='whitespace-pre-line text-muted-foreground'>{exam.zach_note}</p>
          )}
        </li>
      ))}
    </Records>
  )
}

function rankTitle({ type, ball }: MemberSportCategoryItem) {
  const value = String(ball ?? '').trim()
  if (!value) return type || '—'
  if (type === 'Разряд' && /^[123]$/.test(value)) return value + '-й разряд'
  return type && type !== 'Разряд' ? type + ' · ' + value : value
}

export function ProfileRanks({ memberId }: { memberId: number }) {
  const query = useFetchMemberSportCategoryList(memberId)
  return (
    <Records kind='rank' query={query}>
      {query.data?.map((rank) => (
        <li key={rank.id} className={card}>
          <h3 className={heading}>{rankTitle(rank)}</h3>
          <Details
            fields={[
              ['Выполнен', dateLabel(rank.date_completion)],
              ['Присвоен', dateLabel(rank.date_pr)],
              ['Номер приказа', rank.nomer_prik],
              ['Где присвоили', rank.gde_pris],
            ]}
          />
        </li>
      ))}
    </Records>
  )
}
