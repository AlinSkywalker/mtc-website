import { useMemo, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { ChevronRight, Search } from 'lucide-react'
import apiClient from '../../../api/api'
import { useFetchEventAllDepartmentPlanList } from '../../../queries/eventDepartment'
import type { DepartPlanItem } from '../../../types/api'
import { Status } from '../../../components/publicEvent/Status'
import { dateLabel, panel, segment, segmented } from '../../../components/publicEvent/shared'
import { AssignmentEditor, type AssignmentSelection } from './AssignmentEditor'
import { ParticipantSchedule } from './ParticipantSchedule'
import { useDistribution } from './useDistribution'

export function Distribution({ eventId }: { eventId: number }) {
  const { participants, departments, loading, error, retry } = useDistribution(eventId)
  const plansQuery = useFetchEventAllDepartmentPlanList(eventId)
  const client = useQueryClient()
  const [search, setSearch] = useState('')
  const [incomplete, setIncomplete] = useState(false)
  const [memberId, setMemberId] = useState<number>()
  const [selection, setSelection] = useState<AssignmentSelection>()
  const [notice, setNotice] = useState('')
  const listPositionRef = useRef(0)
  const listHeadingRef = useRef<HTMLHeadingElement>(null)
  const scheduleRef = useRef<HTMLDivElement>(null)
  const plans = useMemo(() => {
    const byDay = new Map<string, DepartPlanItem[]>()
    for (const plan of plansQuery.data ?? []) {
      const key = `${plan.start?.slice(0, 10)}/${plan.department}`
      const items = byDay.get(key) ?? []
      items.push(plan)
      byDay.set(key, items)
    }
    return byDay
  }, [plansQuery.data])

  if (!participants || !participants.length) {
    return (
      <Status
        loading={loading}
        error={error}
        retry={retry}
        subject='распределение'
        empty='В мероприятии пока нет участников'
      />
    )
  }
  const person = participants.find((item) => item.id === memberId)
  const missing = participants.filter((item) => item.assigned < item.days.length)
  const visible = (incomplete ? missing : participants).filter((item) =>
    item.name
      .toLocaleLowerCase('ru')
      .replaceAll('ё', 'е')
      .includes(search.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е')),
  )

  function selectMember(id?: number) {
    const mobile = window.matchMedia('(width < 48rem)').matches
    if (mobile && id !== undefined) listPositionRef.current = window.scrollY
    setMemberId(id)
    setNotice('')
    if (!mobile) return
    window.requestAnimationFrame(() => {
      if (id === undefined) {
        window.scrollTo(0, listPositionRef.current)
        listHeadingRef.current?.focus({ preventScroll: true })
      } else {
        scheduleRef.current?.scrollIntoView({ block: 'start' })
        scheduleRef.current?.focus({ preventScroll: true })
      }
    })
  }

  async function save(departmentId: number | null, dates: string[], onlyUnassigned: boolean) {
    try {
      await apiClient.post(`/api/eventList/${eventId}/member/${memberId}/departmentAssignments`, {
        departmentId,
        dates,
        onlyUnassigned,
      })
    } catch (reason) {
      if (isAxiosError(reason) && [404, 422].includes(reason.response?.status ?? 0)) {
        await client.invalidateQueries({ queryKey: ['event', eventId] })
        throw new Error(
          'Участник, отделение или их даты изменились. Проверьте расписание и повторите действие.',
          { cause: reason },
        )
      }
      throw reason
    }
    await Promise.all([
      client.invalidateQueries({
        queryKey: ['event', eventId, 'member', memberId, 'departmentByDate'],
      }),
      client.invalidateQueries({ queryKey: ['event', eventId, 'member'], exact: true }),
      client.invalidateQueries({
        queryKey: ['event', eventId, 'department'],
        predicate: ({ queryKey }) =>
          queryKey[3] === 'allDepartmentMembers' || queryKey[4] === 'member',
      }),
    ])
    setNotice(departmentId === null ? 'Назначения сняты' : 'Распределение сохранено')
  }

  return (
    <div className='grid items-start gap-4 md:grid-cols-[minmax(230px,30%)_minmax(0,1fr)]'>
      <aside className={`${panel} ${person ? 'hidden md:block' : ''} md:sticky md:top-[84px]`}>
        <div className='grid gap-3 p-4'>
          <h2 ref={listHeadingRef} tabIndex={-1} className='font-display text-lg font-bold'>
            Участники <span className='text-sm text-muted-foreground'>{participants.length}</span>
          </h2>
          <label className='flex items-center gap-2 rounded-md border px-3 focus-within:ring-2 focus-within:ring-ring'>
            <Search aria-hidden className='size-4 text-muted-foreground' />
            <input
              type='search'
              aria-label='Поиск участника'
              placeholder='Поиск по ФИО'
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className='h-11 w-full min-w-0 outline-none'
            />
          </label>
          <div className={`${segmented} mb-0 sm:w-full`}>
            <button
              className={segment}
              type='button'
              aria-pressed={!incomplete}
              onClick={() => setIncomplete(false)}
            >
              Все
            </button>
            <button
              className={segment}
              type='button'
              aria-pressed={incomplete}
              onClick={() => setIncomplete(true)}
            >
              Без отделения ({missing.length})
            </button>
          </div>
        </div>
        <ul className='divide-y border-t md:max-h-[calc(100dvh-260px)] md:overflow-y-auto'>
          {visible.map((item) => (
            <li key={item.id}>
              <button
                type='button'
                aria-current={person?.id === item.id ? 'true' : undefined}
                onClick={() => selectMember(item.id)}
                className='flex w-full items-center gap-3 border-l-2 border-transparent px-4 py-3 text-left hover:bg-accent aria-[current=true]:border-primary aria-[current=true]:bg-[#fff0e3]'
              >
                <span className='min-w-0 flex-1'>
                  <span className='block font-semibold'>{item.name}</span>
                  <span className='block text-xs text-muted-foreground'>
                    {dateLabel(item.days[0]?.date, 'dd.MM')} —{' '}
                    {dateLabel(item.days.at(-1)?.date, 'dd.MM')}
                  </span>
                  <span
                    className={`text-xs ${item.assigned < item.days.length ? 'text-[#a33e16]' : 'text-[#166447]'}`}
                  >
                    {item.days.length
                      ? `${item.assigned} из ${item.days.length} дн. распределено`
                      : 'Даты пребывания не указаны'}
                  </span>
                </span>
                <ChevronRight aria-hidden className='size-4 shrink-0 text-muted-foreground' />
              </button>
            </li>
          ))}
          {!visible.length && (
            <li className='p-4 text-sm text-muted-foreground'>Участники не найдены</li>
          )}
        </ul>
      </aside>
      {person ? (
        <div ref={scheduleRef} tabIndex={-1} className='min-w-0 scroll-mt-20'>
          <ParticipantSchedule
            key={person.id}
            person={person}
            plans={plans}
            back={() => selectMember()}
            edit={(selection) => {
              setNotice('')
              setSelection(selection)
            }}
            notice={notice}
            plansStatus={
              plansQuery.data && !plansQuery.isError ? undefined : (
                <Status
                  loading={plansQuery.isLoading}
                  error={plansQuery.isError}
                  retry={() => void plansQuery.refetch()}
                  subject='планы отделений'
                />
              )
            }
          />
        </div>
      ) : (
        <p className={`${panel} hidden p-6 text-muted-foreground md:block`}>
          Выберите участника, чтобы посмотреть расписание и назначить отделения.
        </p>
      )}
      {person && selection && (
        <AssignmentEditor
          person={person}
          departments={departments}
          selection={selection}
          plans={plans}
          plansUnavailable={!plansQuery.data || plansQuery.isError}
          close={() => setSelection(undefined)}
          save={save}
        />
      )}
    </div>
  )
}
