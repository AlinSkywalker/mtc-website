import { eachDayOfInterval, format } from 'date-fns'
import { useState } from 'react'
import { useFetchEventMemberList, type EventDetails } from '../../queries/event'
import { useFetchEventAllDepartmentMembersList } from '../../queries/eventDepartment'
import type { DepartmentItem } from '../../types/api'
import { Badge } from './Badge'
import { dateLabel, panel } from '../../components/publicEvent/shared'
import { Status } from '../../components/publicEvent/Status'
import { DayPicker } from './DayPicker'
import { SquadCard } from './SquadCard'
import { SquadTitle } from './SquadTitle'

export function Roster({
  event,
  departments,
  showPeople,
  onEdit,
}: {
  event: EventDetails
  departments: DepartmentItem[]
  showPeople: boolean
  onEdit?: (department: DepartmentItem) => void
}) {
  const assignments = useFetchEventAllDepartmentMembersList(event.id)
  const people = useFetchEventMemberList(event.id)
  const days = eachDayOfInterval({ start: event.event_start, end: event.event_finish })
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      days.findIndex((day) => dateLabel(day) === dateLabel(new Date())),
    ),
  )
  const index = Math.min(selected, days.length - 1)
  const date = format(days[index], 'yyyy-MM-dd')
  const active = showPeople
    ? departments.filter(
        (d) =>
          (!d.depart_dates || d.depart_dates.slice(0, 10) <= date) &&
          (!d.depart_datef || d.depart_datef.slice(0, 10) >= date),
      )
    : departments
  if (showPeople && (!assignments.data || !people.data))
    return (
      <Status
        loading={assignments.isLoading || people.isLoading}
        error={assignments.isError || people.isError}
        subject='состав отделений'
        retry={() => {
          if (assignments.isError) void assignments.refetch()
          if (people.isError) void people.refetch()
        }}
      />
    )
  const byId = new Map(people.data?.map((person) => [person.id, person]))
  const rows = showPeople
    ? assignments.data?.filter((row) => row.membd_date?.slice(0, 10) === date)
    : assignments.data
  return (
    <>
      {showPeople && <DayPicker days={days} index={index} select={setSelected} />}
      {!active.length && <Status empty='На этот день нет отделений' />}
      <div className='grid items-start gap-4 md:grid-cols-2'>
        {active.map((dept) => {
          const unique = new Map<number, { name: string; rank: string }>()
          for (const row of rows || []) {
            if (row.membd_dep !== dept.id || !row.membd_memb) continue
            const person = byId.get(row.membd_memb)
            const key = person?.eventmemb_memb ?? -row.membd_memb
            if (key === dept.depart_inst) continue
            unique.set(key, {
              name: row.fio || person?.fio || '—',
              rank: person?.ball ? String(person.ball) + ' разр.' : 'б/р',
            })
          }
          const coach = typeof dept.inst_fio === 'string' ? dept.inst_fio : ''
          const count = unique.size + Number(Boolean(coach))
          if (!showPeople)
            return (
              <SquadCard
                key={dept.id}
                dept={dept}
                count={assignments.data && people.data ? count : undefined}
                onEdit={onEdit}
              />
            )
          return (
            <article key={dept.id} className={panel}>
              <div className='flex items-center justify-between gap-2 bg-accent/50 px-4 py-3'>
                <SquadTitle dept={dept} />
                <span className='shrink-0 text-sm text-muted-foreground'>{count} чел.</span>
              </div>
              <ul className='divide-y'>
                {coach && (
                  <li className='flex items-center justify-between gap-3 px-4 py-3 font-medium'>
                    {coach}
                    <Badge tone='dark'>Инструктор</Badge>
                  </li>
                )}
                {[...unique].map(([key, person]) => (
                  <li key={key} className='flex items-start justify-between gap-2 px-4 py-3'>
                    {person.name}
                    <span className='shrink-0 text-sm text-muted-foreground'>{person.rank}</span>
                  </li>
                ))}
                {!count && (
                  <li className='p-4 text-sm text-muted-foreground'>Состав пока не определён</li>
                )}
              </ul>
            </article>
          )
        })}
      </div>
    </>
  )
}
