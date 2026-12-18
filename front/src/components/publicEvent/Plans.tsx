import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { eachDayOfInterval, format, startOfToday } from 'date-fns'
import { CalendarDays, ChevronDown, Pencil } from 'lucide-react'
import apiClient from '../../api/api'
import { useAuth } from '../../hooks/useAuth'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import type { EventDetails } from '../../queries/event'
import { useFetchEventAllDepartmentPlanList } from '../../queries/eventDepartment'
import type { DepartmentItem, DepartPlanItem } from '../../types/api'
import { EventDepartmentPlanDialog } from '../eventTabs/dialogs/EventDepartmentPlanDialog'
import { PlanResultDialog, planResultState } from '../eventTabs/dialogs/PlanResultDialog'
import { isPlanEditable } from '../../utils/isPlanEditable'
import { Status } from './shared'

type Selection = { departmentId: number } & (
  | { kind: 'edit'; date: string; plan?: DepartPlanItem }
  | { kind: 'result'; plan: DepartPlanItem }
)

function ApprovePlan({
  eventId,
  departmentId,
  plan,
}: {
  eventId: number
  departmentId: number
  plan: DepartPlanItem
}) {
  const client = useQueryClient()
  const approve = useMutation({
    mutationFn: () =>
      apiClient.post(
        `/api/eventList/${eventId}/department/${departmentId}/plan/${plan.id}/approve`,
      ),
    onSuccess: () => {
      const key = ['event', eventId, 'department', 'allDepartmentPlan']
      client.setQueryData<DepartPlanItem[]>(key, (rows) =>
        rows?.map((row) => (row.id === plan.id ? { ...row, approved_st: 1 } : row)),
      )
    },
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', 'allDepartmentPlan'],
        }),
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', departmentId, 'plan'],
        }),
      ]),
  })
  return (
    <>
      <button
        type='button'
        className='min-h-7 flex-1 rounded-[5px] bg-[#fff0e6] p-[5px] text-[#a33e16] enabled:hover:brightness-95 disabled:cursor-default disabled:bg-accent disabled:text-muted-foreground'
        disabled={plan.approved_st !== 0 || approve.isPending}
        onClick={() => approve.mutate()}
      >
        {plan.approved_st === 1
          ? 'Подтверждено'
          : approve.isPending
            ? 'Подтверждаем…'
            : 'Подтвердить'}
      </button>
      {approve.isError && plan.approved_st === 0 && (
        <span role='alert' className='order-last w-full text-destructive'>
          Не удалось подтвердить план. Попробуйте ещё раз.
        </span>
      )}
    </>
  )
}

function PlanCell({
  plans = [],
  eventId,
  departmentId,
  date,
  canApprove,
  canManage,
  select,
}: {
  plans?: DepartPlanItem[]
  eventId: number
  departmentId: number
  date: string
  canApprove: boolean
  canManage: boolean
  select: (value: Selection) => void
}) {
  return (
    <div className='grid min-w-0 gap-1.5'>
      {plans.map((plan) => {
        const tone =
          plan.type === 'Восхождение'
            ? 'bg-[#b7410c] text-white'
            : ['Заезд', 'Отъезд', 'Выезд'].includes(plan.type ?? '')
              ? 'bg-secondary text-white'
              : 'bg-[#fff0e6] text-[#a33e16]'
        const details = [
          plan.mount_name,
          plan.rout_name,
          plan.rout_comp,
          plan.laba_name,
          plan.place,
        ]
          .filter(Boolean)
          .join(' · ')
        const result = canManage ? planResultState(plan) : 'hidden'
        return (
          <div
            key={plan.id}
            className='flex min-w-0 flex-col gap-1 rounded-md border border-[#e1e8ee] bg-[#f6f8fa] p-[7px]'
          >
            <div className='flex items-center justify-between gap-1'>
              <span
                className={`rounded px-[5px] py-0.5 text-[11px] leading-4 font-semibold ${tone}`}
              >
                {plan.type}
              </span>
              {canManage && (
                <button
                  type='button'
                  disabled={!isPlanEditable(plan)}
                  title='Редактировать'
                  aria-label={`Редактировать: ${plan.type}`}
                  className='rounded bg-[#edf2f5] px-1.5 py-1 enabled:hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40'
                  onClick={() => select({ kind: 'edit', departmentId, date, plan })}
                >
                  <Pencil size={16} />
                </button>
              )}
            </div>
            {details && <p className='text-[13px] leading-[18px]'>{details}</p>}
            {plan.comment && (
              <p className='text-[11px] leading-[15px] whitespace-pre-wrap text-muted-foreground'>
                {plan.comment}
              </p>
            )}
            {(canApprove || result !== 'hidden') && (
              <div className='flex flex-wrap gap-1.5 pt-[3px] text-xs leading-[18px] font-semibold'>
                {canApprove && (
                  <ApprovePlan eventId={eventId} departmentId={departmentId} plan={plan} />
                )}
                {result !== 'hidden' && (
                  <button
                    type='button'
                    className='min-h-7 rounded-[5px] border bg-white px-[5px] py-1 enabled:hover:bg-accent disabled:cursor-default disabled:opacity-50'
                    disabled={result === 'disabled'}
                    onClick={() => select({ kind: 'result', departmentId, plan })}
                  >
                    Результат
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}
      {canManage && (
        <button
          type='button'
          className='min-h-[30px] rounded-[5px] border bg-white px-1.5 py-[5px] text-xs font-semibold text-[#a33e16] hover:bg-[#fff0e6]'
          onClick={() => select({ kind: 'edit', departmentId, date })}
        >
          + Добавить план
        </button>
      )}
      {!plans.length && !canManage && <span className='text-muted-foreground'>—</span>}
    </div>
  )
}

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
    userInfo: { memberId },
  } = useAuth()
  const admin = useIsAdmin()
  const canApprove = admin || (!!memberId && memberId === event.event_st)
  const today = startOfToday()
  const [all, setAll] = useState(() => new Date(event.event_finish) < today)
  const [departmentId, setDepartmentId] = useState('')
  const selectedDepartment = departments.find((d) => String(d.id) === departmentId)
  const visibleDepartments = selectedDepartment ? [selectedDepartment] : departments
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({})
  const [selection, select] = useState<Selection>()
  if (!data)
    return <Status loading={isLoading} error={isError} retry={refetch} subject='планы отделений' />
  const todayKey = format(today, 'yyyy-MM-dd')
  const first = format(event.event_start, 'yyyy-MM-dd')
  const last = format(event.event_finish, 'yyyy-MM-dd')
  const defaultDay = first <= todayKey && todayKey <= last ? todayKey : first
  const days = eachDayOfInterval({ start: event.event_start, end: event.event_finish }).filter(
    (day) => all || day >= today,
  )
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
        <Status empty='Будущих дат нет. Выберите «Все даты», чтобы посмотреть планы.' />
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
              {days.map((day) => {
                const iso = format(day, 'yyyy-MM-dd')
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
                      <span className='hidden md:inline'>{format(day, 'dd.MM')}</span>
                      <button
                        type='button'
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedDays((previous) => ({ ...previous, [iso]: !expanded }))
                        }
                        className='flex min-h-11 w-full items-center gap-2 px-4 py-2 md:hidden'
                      >
                        <CalendarDays aria-hidden className='size-4' />
                        {format(day, 'dd.MM')}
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
                          canApprove={canApprove}
                          canManage={canApprove || (!!memberId && memberId === d.depart_inst)}
                          select={select}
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
      {selection?.kind === 'edit' && (
        <EventDepartmentPlanDialog
          publicDepartment={departments.find((d) => d.id === selection.departmentId)}
          eventId={event.id}
          departmentId={selection.departmentId}
          date={selection.date}
          plan={selection.plan}
          fixedDistrict={event.raion_id_list}
          open
          setOpen={() => select(undefined)}
        />
      )}
      {selection?.kind === 'result' && (
        <PlanResultDialog
          publicView
          eventId={event.id}
          departmentId={selection.departmentId}
          plan={selection.plan}
          onClose={() => select(undefined)}
        />
      )}
    </>
  )
}
