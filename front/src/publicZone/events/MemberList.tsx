import { Link } from 'react-router-dom'
import type { EventDetails } from '../../queries/event'
import type { EventMemberItem } from '../../types/api'
import { dateLabel, label, panel } from '../../components/publicEvent/shared'
import { Role } from './MemberRole'
import { EditMember } from './EditMember'

function priority(role?: string) {
  return role === 'Инструктор' ? 0 : 1
}

function renderMemberName({ fio, eventmemb_memb }: EventMemberItem, eventId: number) {
  if (!eventmemb_memb || !fio) return fio || '—'

  return (
    <Link
      to={`/member/${eventmemb_memb}?eventId=${eventId}`}
      className='underline decoration-border underline-offset-4 hover:decoration-current'
    >
      {fio}
    </Link>
  )
}

export function MemberList({
  event,
  data,
  onEdit,
}: {
  event: EventDetails
  data: EventMemberItem[]
  onEdit?: (member: EventMemberItem) => void
}) {
  const people = [...data].sort(
    (a, b) =>
      priority(a.eventmemb_role) - priority(b.eventmemb_role) ||
      (a.fio || '').localeCompare(b.fio || '', 'ru'),
  )
  const stats = [
    ['Всего', people.length],
    ['Инструкторы', people.filter((m) => m.eventmemb_role === 'Инструктор').length],
    [
      'Мужчины / Женщины',
      `${people.filter((m) => m.gender === 'М').length} / ${people.filter((m) => m.gender === 'Ж').length}`,
    ],
  ]
  return (
    <>
      <dl className={`${panel} mb-5 grid grid-cols-3 divide-x`}>
        {stats.map(([name, count]) => (
          <div key={name} className='px-2 py-3 sm:px-4'>
            <dt className={`${label} max-sm:text-[10px]`}>{name}</dt>
            <dd className='mt-1 font-display text-lg font-bold'>{count}</dd>
          </div>
        ))}
      </dl>
      <div className={panel}>
        <table className='hidden w-full border-collapse text-left text-sm md:table'>
          <thead className={`${label} bg-accent/50`}>
            <tr>
              {['ФИО', 'Заезд', 'Выезд', 'Роль', 'Пол', 'Разряд'].map((title, i) => (
                <th key={title} className={`px-4 py-3 font-medium ${i > 3 ? 'text-center' : ''}`}>
                  {title}
                </th>
              ))}
              {onEdit && (
                <th scope='col'>
                  <span className='sr-only'>Действия</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className='divide-y'>
            {people.map((m) => (
              <tr key={m.id} className='[&>td]:px-4 [&>td]:py-3.5'>
                <td className='font-medium'>{renderMemberName(m, event.id)}</td>
                <td className='text-muted-foreground'>{dateLabel(m.eventmemb_dates)}</td>
                <td className='text-muted-foreground'>{dateLabel(m.eventmemb_datef)}</td>
                <td>
                  <Role role={m.eventmemb_role} />
                </td>
                <td className='text-center'>{String(m.gender || '—')}</td>
                <td className='text-center font-display font-bold'>{String(m.ball || '—')}</td>
                {onEdit && (
                  <td>
                    <EditMember member={m} onEdit={onEdit} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className='divide-y md:hidden'>
          {people.map((m) => (
            <li className='flex items-center justify-between gap-3 px-4 py-3' key={m.id}>
              <div>
                <p className='font-medium'>{renderMemberName(m, event.id)}</p>
                <div className='mt-1 flex items-center gap-2 text-xs text-muted-foreground'>
                  <Role role={m.eventmemb_role} />
                  {m.gender === 'М' ? 'муж.' : m.gender === 'Ж' ? 'жен.' : ''}
                </div>
                {(dateLabel(m.eventmemb_dates) !== dateLabel(event.event_start) ||
                  dateLabel(m.eventmemb_datef) !== dateLabel(event.event_finish)) && (
                  <p className='mt-1 text-xs text-muted-foreground'>
                    {dateLabel(m.eventmemb_dates)} — {dateLabel(m.eventmemb_datef)}
                  </p>
                )}
              </div>
              <div className='flex shrink-0 items-center gap-1'>
                <div className='text-center'>
                  <div className='text-[10px] tracking-wider text-muted-foreground uppercase'>
                    Разр.
                  </div>
                  <span className='font-display text-sm font-bold'>{String(m.ball || '—')}</span>
                </div>
                {onEdit && <EditMember member={m} onEdit={onEdit} />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
