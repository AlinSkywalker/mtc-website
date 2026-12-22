import { useState } from 'react'
import { eachDayOfInterval, format, startOfToday } from 'date-fns'
import { CalendarDays, ChevronDown } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import type { EventDetails } from '../../queries/event'
import { useFetchEventAllDepartmentPlanList } from '../../queries/eventDepartment'
import type { DepartmentItem, DepartPlanItem } from '../../types/api'
import { isDepartmentActiveOn } from '../../utils/isDepartmentActiveOn'
import { EventDepartmentPlanDialog } from '../../components/eventTabs/dialogs/EventDepartmentPlanDialog'
import { PlanResultDialog } from '../../components/eventTabs/dialogs/PlanResultDialog'
import { Status } from '../../components/publicEvent/Status'
import { type Selection, PlanCell } from './PlanCell'
import { useCanManageEvent } from '../../components/publicEvent/EventEditor'

const dateColumn =
  'md:sticky md:left-0 md:z-10 md:min-w-[100px] md:text-center md:shadow-[1px_0_0_#d1d9df]'

export function Plans({
  event,
  departments,
}: {
  event: EventDetails
  departments: DepartmentItem[]
}) {
  const { data, isLoading, isError, refetch } = useFetchEventAllDepartmentPlanList(event.id)
  const {
    userInfo: { memberId, role },
  } = useAuth()
  const canWrite = role === 'ADMIN_ROLE' || event.status !== 'closed'
  const canApprove = useCanManageEvent(event) && canWrite
  const today = startOfToday()
  const [all, setAll] = useState(() => new Date(event.event_finish) < today)
  const [departmentId, setDepartmentId] = useState('')
  const selectedDepartment = departments.find((d) => String(d.id) === departmentId)
  const visibleDepartments = selectedDepartment ? [selectedDepartment] : departments
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({})
  const [selection, setSelection] = useState<Selection>()
  if (!data)
    return (
      <Status
        loading={isLoading}
        error={isError}
        retry={() => void refetch()}
        subject='планы отделений'
      />
    )
  const todayKey = format(today, 'yyyy-MM-dd')
  const departmentStart = selectedDepartment?.depart_dates?.slice(0, 10)
  const departmentFinish = selectedDepartment?.depart_datef?.slice(0, 10)
  const days = eachDayOfInterval({ start: event.event_start, end: event.event_finish })
    .map((date) => ({ date, iso: format(date, 'yyyy-MM-dd') }))
    .filter(
      ({ iso }) =>
        (all || iso >= todayKey) &&
        (!departmentStart || iso >= departmentStart) &&
        (!departmentFinish || iso <= departmentFinish),
    )
  const defaultDay = days.find(({ iso }) => iso === todayKey)?.iso ?? days[0]?.iso
  const cells = new Map<string, DepartPlanItem[]>()
  for (const plan of data) {
    const key = `${plan.start?.slice(0, 10)}-${plan.department}`
    const list = cells.get(key) ?? []
    list.push(plan)
    cells.set(key, list)
  }
  return (
    <>
      <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
        <div
          role='group'
          aria-label='Период'
          className='flex flex-wrap items-center gap-2.5 text-sm font-semibold'
        >
          <span className='text-[13px] text-muted-foreground'>Период</span>
          <div className='flex rounded-md bg-[#edf2f5]'>
            {[false, true].map((value) => (
              <button
                type='button'
                key={String(value)}
                aria-pressed={all === value}
                onClick={() => setAll(value)}
                className='min-h-8 rounded-md border border-transparent px-[11px] py-[5px] text-muted-foreground aria-pressed:border-border aria-pressed:bg-white aria-pressed:text-foreground'
              >
                {value ? 'Все даты' : 'Будущие даты'}
              </button>
            ))}
          </div>
        </div>
        <label className='flex w-full min-w-0 items-center gap-2.5 text-[13px] font-semibold text-muted-foreground sm:w-auto'>
          Отделение
          <span className='relative min-w-0 flex-1'>
            <select
              className='min-h-11 w-full cursor-pointer appearance-none truncate rounded-md border bg-white py-1.5 pr-9 pl-3 text-sm font-semibold text-foreground sm:min-h-8 sm:w-64'
              value={selectedDepartment?.id ?? ''}
              onChange={(e) => setDepartmentId(e.target.value)}
            >
              <option value=''>Все отделения</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {[d.depart_tip, d.depart_name].filter(Boolean).join(' ') || `Отделение №${d.id}`}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className='pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2'
            />
          </span>
        </label>
      </div>
      {!days.length ? (
        <Status
          empty={
            all
              ? 'У выбранного отделения нет дат в периоде мероприятия.'
              : 'Будущих дат нет. Выберите «Все даты», чтобы посмотреть планы.'
          }
        />
      ) : (
        <div
          style={{ '--plan-columns': visibleDepartments.length } as React.CSSProperties}
          className='md:max-w-[calc(102px+250px*var(--plan-columns))] md:overflow-x-auto md:rounded-lg md:border md:bg-white'
        >
          <table className='block w-full border-collapse text-left text-sm md:table md:min-w-[calc(100px+210px*var(--plan-columns))] md:table-fixed'>
            <thead className='hidden bg-[#edf2f5] md:table-header-group'>
              <tr>
                <th
                  scope='col'
                  className={`${dateColumn} w-[100px] bg-[#edf2f5] p-3 font-semibold`}
                >
                  Дата
                </th>
                {visibleDepartments.map((d) => (
                  <th scope='col' key={d.id} className='border-l p-[11px] font-semibold'>
                    <div className='flex items-center gap-[7px]'>
                      <span className='rounded bg-secondary px-1.5 py-[3px] text-xs text-white'>
                        {d.depart_tip}
                      </span>
                      {d.depart_name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='grid gap-3 md:table-row-group'>
              {days.map(({ date, iso }) => {
                const expanded = expandedDays[iso] ?? iso === defaultDay
                return (
                  <tr
                    key={iso}
                    className='block overflow-hidden rounded-lg border bg-white align-top md:table-row md:overflow-visible md:rounded-none md:border-0 md:border-t'
                  >
                    <th
                      scope='row'
                      className={`${dateColumn} block bg-[#f6f8fa] font-display font-bold md:table-cell md:p-[11px]`}
                    >
                      <span className='hidden md:inline'>{format(date, 'dd.MM')}</span>
                      <button
                        type='button'
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedDays((previous) => ({ ...previous, [iso]: !expanded }))
                        }
                        className='flex min-h-11 w-full items-center gap-2 px-4 py-2 md:hidden'
                      >
                        <CalendarDays aria-hidden className='size-4' />
                        {format(date, 'dd.MM')}
                        <ChevronDown
                          aria-hidden
                          className={`ml-auto size-5 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </th>
                    {visibleDepartments.map((d) => (
                      <td
                        key={d.id}
                        className={`${expanded ? 'grid' : 'hidden'} gap-2 border-t p-2 md:table-cell md:border-t-0 md:border-l`}
                      >
                        <span className='font-semibold md:hidden'>
                          {d.depart_tip} {d.depart_name}
                        </span>
                        <PlanCell
                          plans={cells.get(`${iso}-${d.id}`)}
                          eventId={event.id}
                          departmentId={d.id}
                          date={iso}
                          departmentActive={isDepartmentActiveOn(d, iso)}
                          canApprove={canApprove}
                          canManage={
                            canWrite && (canApprove || (memberId > 0 && memberId === d.depart_inst))
                          }
                          select={setSelection}
                        />
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {canWrite && selection?.kind === 'edit' && (
        <EventDepartmentPlanDialog
          publicDepartment={departments.find((d) => d.id === selection.departmentId)}
          eventId={event.id}
          departmentId={selection.departmentId}
          date={selection.date}
          plan={selection.plan}
          fixedDistrict={event.raion_id_list}
          open
          setOpen={() => setSelection(undefined)}
        />
      )}
      {canWrite && selection?.kind === 'result' && (
        <PlanResultDialog
          publicView
          eventId={event.id}
          departmentId={selection.departmentId}
          plan={selection.plan}
          onClose={() => setSelection(undefined)}
        />
      )}
    </>
  )
}
