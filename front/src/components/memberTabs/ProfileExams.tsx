import type { PublicMember } from '../../queries/publicMember'
import { useFetchMemberExamList } from '../../queries/member'
import { dateLabel } from '../publicEvent/shared'
import { Records } from './ProfileRecords'
import { card, heading, caption } from './profileQualificationStyles'
import { Details } from './QualificationDetails'

export function ProfileExams({
  memberId,
  records,
}: {
  memberId?: number
  records?: PublicMember['exams']
}) {
  const privateQuery = useFetchMemberExamList(memberId)
  const query = records ? { data: records, isLoading: false, isError: false } : privateQuery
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
