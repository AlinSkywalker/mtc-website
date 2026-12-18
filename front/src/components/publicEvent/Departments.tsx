import { eachDayOfInterval, format } from 'date-fns'
import { useEffect, useRef, useState } from 'react'
import { ru } from 'date-fns/locale'
import { CalendarDays, ChevronLeft, ChevronRight, Users } from 'lucide-react'
import { useFetchEventMemberList, type EventDetails, type UpcomingEvent } from '../../queries/event'
import {
  useFetchEventAllDepartmentMembersList,
  useFetchEventDepartmentList,
  useFetchEventAllDepartmentPlanList,
} from '../../queries/eventDepartment'
import type { DepartmentItem, DepartPlanItem } from '../../types/api'
import { Badge, dateLabel, label, panel, Status } from './shared'

function SquadTitle({ dept }: { dept: DepartmentItem }) {
  return (
    <div className='flex items-center gap-3 font-display font-bold'>
      <span className='rounded-md bg-secondary px-2 py-1.5 text-sm text-white'>
        {dept.depart_tip}
      </span>
      <span>{dept.depart_name}</span>
    </div>
  )
}

function SquadCard({ dept, count }: { dept: DepartmentItem; count?: number }) {
  return (
    <article className={`${panel} p-5`}>
      <div className='mb-4 flex items-center gap-3 border-b border-dashed pb-4'>
        <span className='rounded-md bg-secondary px-2 py-1.5 font-display text-sm font-bold text-white'>
          {dept.depart_tip}
        </span>
        {dept.depart_name && (
          <div>
            <p className={label}>Позывной</p>
            <h3 className='font-display text-lg leading-tight font-bold'>{dept.depart_name}</h3>
          </div>
        )}
        {count !== undefined && (
          <span className='ml-auto flex items-center gap-1.5 text-sm text-muted-foreground'>
            <Users size={16} />
            {count}
          </span>
        )}
      </div>
      <dl className='grid grid-cols-2 gap-3 text-sm'>
        <div>
          <dt className={label}>Старт</dt>
          <dd>{dateLabel(dept.depart_dates)}</dd>
        </div>
        <div>
          <dt className={label}>Финиш</dt>
          <dd>{dateLabel(dept.depart_datef)}</dd>
        </div>
        {typeof dept.inst_fio === 'string' && dept.inst_fio && (
          <div className='col-span-2'>
            <dt className={label}>Инструктор / тренер</dt>
            <dd>{dept.inst_fio}</dd>
          </div>
        )}
      </dl>
    </article>
  )
}

export function GuestDepartments({ event }: { event: UpcomingEvent }) {
  if (!event.depart_types_list?.length) return <Status empty='Отделения пока не объявлены' />
  return (
    <div className='grid gap-4 md:grid-cols-2'>
      {event.depart_types_list.map((type, i) => (
        <SquadCard
          key={i}
          dept={{
            id: i,
            depart_tip: type,
            depart_dates: event.depart_start_dates_list?.[i],
            depart_datef: event.depart_finish_dates_list?.[i],
          }}
        />
      ))}
    </div>
  )
}

function DayPicker({
  days,
  index,
  select,
}: {
  days: Date[]
  index: number
  select: (day: number) => void
}) {
  const current = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const button = current.current
    const strip = button?.parentElement
    if (button && strip) {
      strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2
    }
  }, [index])
  const arrow =
    'grid size-9 shrink-0 place-items-center rounded-md border bg-white hover:bg-accent disabled:opacity-35 disabled:cursor-default'
  return (
    <div className='mb-5'>
      <p aria-live='polite' className='mb-3 flex items-center gap-2 text-sm font-semibold'>
        <CalendarDays size={16} className='text-primary' />
        {format(days[index], 'd MMMM yyyy, EEEE', { locale: ru })}
      </p>
      <div className='flex items-center gap-2'>
        <button
          type='button'
          aria-label='Предыдущий день'
          className={arrow}
          disabled={index === 0}
          onClick={() => select(index - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <div
          role='group'
          aria-label='Дни мероприятия'
          className='relative flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none]'
        >
          {days.map((day, i) => (
            <button
              type='button'
              key={day.getTime()}
              ref={index === i ? current : null}
              aria-pressed={index === i}
              aria-label={format(day, 'd MMMM yyyy', { locale: ru })}
              className='flex min-w-16 shrink-0 flex-col items-center rounded-lg border bg-white px-3 py-2 text-sm hover:border-primary aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-white'
              onClick={() => select(i)}
            >
              <span className='text-xs uppercase opacity-75'>
                {format(day, 'EEEEEE', { locale: ru })}
              </span>
              <span className='font-display text-xs font-bold'>{format(day, 'dd.MM')}</span>
            </button>
          ))}
        </div>
        <button
          type='button'
          aria-label='Следующий день'
          className={arrow}
          disabled={index === days.length - 1}
          onClick={() => select(index + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}

function Roster({
  event,
  departments,
  showPeople,
}: {
  event: EventDetails
  departments: DepartmentItem[]
  showPeople: boolean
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

function PlanCell({ plans }: { plans?: DepartPlanItem[] }) {
  if (!plans?.length) return <span className='text-muted-foreground'>—</span>
  return (
    <div className='grid gap-2'>
      {plans.map((plan) => {
        const tone =
          plan.type === 'Восхождение'
            ? 'orange'
            : ['Заезд', 'Отъезд', 'Выезд'].includes(plan.type || '')
              ? 'dark'
              : plan.type === 'Отдых'
                ? 'gray'
                : 'soft'
        return (
          <div key={plan.id}>
            <Badge tone={tone}>{plan.type}</Badge>
            <p className='mt-1 text-sm'>
              {[
                plan.mount_name,
                plan.rout_name,
                plan.rout_comp,
                plan.laba_name,
                plan.place,
                plan.comment,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        )
      })}
    </div>
  )
}

function Plans({ event, departments }: { event: EventDetails; departments: DepartmentItem[] }) {
  const { data, isLoading, isError, refetch } = useFetchEventAllDepartmentPlanList(event.id)
  if (!data)
    return <Status loading={isLoading} error={isError} retry={refetch} subject='планы отделений' />
  const days = eachDayOfInterval({ start: event.event_start, end: event.event_finish })
  const cells = new Map<string, DepartPlanItem[]>()
  for (const plan of data) {
    const key = `${plan.start?.slice(0, 10)}-${plan.department}`
    const items = cells.get(key) || []
    items.push(plan)
    cells.set(key, items)
  }
  return (
    <div className='space-y-3 md:overflow-x-auto md:rounded-lg md:border md:bg-white'>
      <table className='block w-full border-collapse text-left text-sm md:table'>
        <thead className='hidden bg-accent/50 md:table-header-group'>
          <tr>
            <th className={`${label} w-24 px-4 py-3`}>Дата</th>
            {departments.map((d) => (
              <th key={d.id} className='min-w-48 px-4 py-2'>
                <SquadTitle dept={d} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className='grid gap-3 md:table-row-group'>
          {days.map((day) => {
            const iso = format(day, 'yyyy-MM-dd')
            return (
              <tr
                key={iso}
                className='block overflow-hidden rounded-lg border bg-white align-top md:table-row md:rounded-none md:border-0 md:border-t'
              >
                <th
                  scope='row'
                  className='flex items-center gap-2 bg-accent/50 px-4 py-2 font-display font-bold md:table-cell md:bg-white md:py-3'
                >
                  <CalendarDays className='size-4 md:hidden' />
                  {format(day, 'dd.MM')}
                </th>
                {departments.map((d) => (
                  <td
                    key={d.id}
                    className='grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 border-t px-4 py-3 md:table-cell md:border-t-0 md:border-l'
                  >
                    <span className='font-medium md:hidden'>
                      {d.depart_tip} {d.depart_name}
                    </span>
                    <PlanCell plans={cells.get(`${iso}-${d.id}`)} />
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function Departments({ event, view }: { event: EventDetails; view: string }) {
  const { data, isLoading, isError, refetch } = useFetchEventDepartmentList(event.id)
  if (!data?.length)
    return (
      <Status
        loading={isLoading}
        error={isError}
        retry={refetch}
        subject='отделения'
        empty='Отделения пока не объявлены'
      />
    )
  return view === 'plans' ? (
    <Plans event={event} departments={data} />
  ) : (
    <Roster
      key={event.id}
      event={event}
      departments={data}
      showPeople={view === 'depMembersView'}
    />
  )
}
