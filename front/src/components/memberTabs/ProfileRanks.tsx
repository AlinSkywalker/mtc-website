import { useFetchMemberSportCategoryList } from '../../queries/member'
import type { MemberSportCategoryItem } from '../../types/api'
import { dateLabel } from '../publicEvent/shared'
import { Records } from './ProfileRecords'
import { card, heading } from './profileQualificationStyles'
import { Details } from './QualificationDetails'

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
