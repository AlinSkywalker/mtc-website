import { Dialog } from '@mui/material'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import apiClient from '../../api/api'
import { useFetchEventDepartmentMemberList } from '../../queries/eventDepartment'
import { useFetchEventDepartPlanLabaAscent } from '../../queries/eventDepartPlanLabaAscent'
import {
  useFetchLaboratoryByName,
  useFetchLaboratoryRouteDictionaryList,
} from '../../queries/dictionary'
import type {
  DepartPlanItem,
  EventDepartPlanLabaAscentItem,
  LaboratoryRouteItem,
} from '../../types/api'
import { Field } from '../forms/AuthFields'
import { dateLabel } from './shared'
import '../forms/ProfileForm.css'
import '../forms/EquipmentForm.css'

type Props = {
  eventId: number
  departmentId: number
  plan: DepartPlanItem
  onClose: () => void
}
type Member = { id: number; name: string }
type FormProps = Props & { members: Member[] }
type RouteResult = {
  ascent_member: number
  laba_route: number
  ascent_belay: string
  ascent_type: string
}
type Result =
  | { acceptedMember: number[]; start: string | null; finish: string | null }
  | { data: RouteResult[]; accept: boolean }

function useSaveResult({ eventId, departmentId, plan, onClose }: Props) {
  const client = useQueryClient()
  const base = '/api/eventList/' + eventId + '/department/' + departmentId + '/plan/' + plan.id
  return useMutation({
    mutationFn: async (result: Result) => {
      if ('acceptedMember' in result) {
        await apiClient.post(base + '/accept', result)
        return
      }
      // Only include the flag when awarding credit. The server checks its presence.
      await apiClient.put(base + '/labaAscents' + (result.accept ? '?withAccept=true' : ''), {
        data: result.data,
        ascent_date: plan.start,
      })
    },
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', departmentId, 'plan'],
        }),
        client.invalidateQueries({
          queryKey: ['event', eventId, 'department', 'allDepartmentPlan'],
        }),
      ])
      onClose()
    },
  })
}

function Frame({
  plan,
  onClose,
  busy = false,
  error = false,
  children,
  actions,
}: Props & {
  busy?: boolean
  error?: boolean
  children: ReactNode
  actions?: ReactNode
}) {
  const title =
    plan.type === 'Восхождение'
      ? 'Результат восхождения'
      : plan.type === 'Лекция'
        ? 'Результат лекции'
        : plan.type === 'Практика'
          ? 'Результат практики'
          : 'Результат занятия'
  return (
    <Dialog
      open
      maxWidth={false}
      className='profile-editor plan-editor'
      onClose={busy ? undefined : onClose}
      aria-labelledby='result-title'
      aria-describedby='result-description'
    >
      <div className='registration profile-editor-form'>
        <header>
          <div>
            <h2 id='result-title'>{title}</h2>
            <p id='result-description'>
              {[
                dateLabel(plan.start),
                plan.mount_name,
                plan.rout_name,
                plan.rout_comp,
                plan.laba_name,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <button type='button' aria-label='Закрыть' disabled={busy} onClick={onClose}>
            ×
          </button>
        </header>
        <div className='profile-editor-body'>{children}</div>
        {error && (
          <div role='alert' className='px-4 pb-3 text-destructive'>
            Не удалось сохранить результат. Попробуйте ещё раз.
          </div>
        )}
        <footer className='flex-wrap'>
          <button type='button' disabled={busy} onClick={onClose}>
            Отмена
          </button>
          {actions}
        </footer>
      </div>
    </Dialog>
  )
}

function AscentResult(props: FormProps) {
  const save = useSaveResult(props)
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { start: '', finish: '', participants: props.members.map(() => true) },
  })
  const count = watch('participants').filter(Boolean).length
  const submit = handleSubmit(({ participants, start, finish }) =>
    save.mutate({
      acceptedMember: props.members.filter((_, i) => participants[i]).map((m) => m.id),
      start: start ? dateLabel(start, 'yyyy-MM-dd HH:mm:ss') : null,
      finish: finish ? dateLabel(finish, 'yyyy-MM-dd HH:mm:ss') : null,
    }),
  )
  return (
    <Frame
      {...props}
      busy={save.isPending}
      error={save.isError}
      actions={
        <button type='submit' form='ascent-result' disabled={save.isPending}>
          {save.isPending ? 'Сохранение…' : count ? 'Зачесть' : 'Не зачесть'}
        </button>
      }
    >
      <form id='ascent-result' className='grid gap-4' onSubmit={submit}>
        <div className='editor-row'>
          <Field name='ascent-start' label='Старт'>
            <input
              id='ascent-start'
              className='reg-input'
              type='datetime-local'
              disabled={save.isPending}
              {...register('start')}
            />
          </Field>
          <Field name='ascent-finish' label='На вершине' error={errors.finish?.message}>
            <input
              id='ascent-finish'
              className='reg-input'
              type='datetime-local'
              disabled={save.isPending}
              {...register('finish', {
                validate: (end, { start }) =>
                  !start || !end || start <= end || 'Укажите время не раньше старта',
              })}
            />
          </Field>
        </div>
        <section>
          <h3>
            Участники · {count} из {props.members.length}
          </h3>
          <div className='divide-y divide-[#e4eaef]'>
            {props.members.map((member, i) => (
              <label
                key={member.id}
                className='flex min-h-11 cursor-pointer items-center gap-3 py-2'
              >
                <input
                  type='checkbox'
                  className='reg-check'
                  disabled={save.isPending}
                  {...register(`participants.${i}`)}
                />
                {member.name}
              </label>
            ))}
          </div>
          {!count && (
            <div role='status' className='text-muted-foreground'>
              Восхождение не будет зачтено ни одному участнику.
            </div>
          )}
        </section>
      </form>
    </Frame>
  )
}

function TrainingResult({
  routes,
  saved,
  ...props
}: FormProps & { routes: LaboratoryRouteItem[]; saved: EventDepartPlanLabaAscentItem[] }) {
  const save = useSaveResult(props)
  const [active, setActive] = useState(0)
  const [formElement, setFormElement] = useState<HTMLFormElement | null>(null)
  const { register, watch, handleSubmit, control } = useForm({
    defaultValues: {
      results: props.members.map((member) =>
        routes.map((route) => {
          const entry = saved.find(
            (item) => item.ascent_member === member.id && item.laba_route === route.id,
          )
          return {
            done: !!entry,
            ascent_member: member.id,
            laba_route: route.id,
            ascent_belay: entry?.ascent_belay || 'Уверенно',
            ascent_type: entry?.ascent_type || 'Онсайт',
          }
        }),
      ),
    },
  })
  const results = watch('results')
  const canSave = !save.isPending && results.some((rows) => rows.some((row) => row.done))
  const submit = (accept: boolean) =>
    handleSubmit(({ results }) => {
      const data = results
        .flat()
        .filter((row) => row.done)
        .map(({ done, ...row }) => row)
      if (data.length) save.mutate({ data, accept })
    })
  return (
    <Frame
      {...props}
      busy={save.isPending}
      error={save.isError}
      actions={
        <>
          <button type='button' disabled={!canSave} onClick={submit(false)}>
            Сохранить
          </button>
          <button
            type='submit'
            form='training-result'
            disabled={!canSave}
            className='max-sm:basis-full!'
          >
            {save.isPending ? 'Сохранение…' : 'Сохранить и зачесть'}
          </button>
        </>
      }
    >
      <form
        ref={setFormElement}
        id='training-result'
        onSubmit={submit(true)}
        className='grid gap-4'
      >
        <Field name='result-member' label='Участник'>
          <select
            className='reg-input reg-icon-input'
            id='result-member'
            value={active}
            disabled={save.isPending}
            onChange={(e) => setActive(Number(e.target.value))}
          >
            {props.members.map((member, i) => (
              <option key={member.id} value={i}>
                {member.name} · {results[i].filter((row) => row.done).length} из {routes.length}
              </option>
            ))}
          </select>
        </Field>
        <section>
          <h3>Пройденные трассы</h3>
          <div className='grid gap-2' key={props.members[active].id}>
            {routes.map((route, i) => (
              <div
                key={route.id}
                className='grid items-center gap-2 rounded-lg border border-solid border-[#d1d9df] bg-[#f6f8fa] px-3 py-2 sm:grid-cols-[1fr_168px]'
              >
                <label className='flex min-h-9 cursor-pointer items-center gap-2.5'>
                  <input
                    className='reg-check'
                    type='checkbox'
                    disabled={save.isPending}
                    {...register(`results.${active}.${i}.done`)}
                  />
                  <span className='flex-1 font-medium [overflow-wrap:anywhere]'>
                    {route.labatr_name}
                  </span>
                  {route.labatr_sl && (
                    <span className='rounded bg-[#e4eaef] px-1.5 py-0.5 text-xs font-semibold'>
                      {route.labatr_sl}
                    </span>
                  )}
                </label>
                <Controller
                  control={control}
                  name={`results.${active}.${i}.ascent_belay`}
                  render={({ field }) => (
                    <Menu.Root modal={false}>
                      <Menu.Trigger
                        ref={field.ref}
                        aria-label={`Оценка: ${route.labatr_name}, ${field.value}`}
                        disabled={save.isPending || !results[active][i].done}
                        className='reg-input flex items-center justify-between disabled:opacity-50 data-[state=open]:outline-2 data-[state=open]:outline-[#ac4100]'
                      >
                        {field.value}
                        <ChevronDown aria-hidden className='size-4 text-muted-foreground' />
                      </Menu.Trigger>
                      <Menu.Content
                        align='start'
                        sideOffset={4}
                        collisionBoundary={formElement?.parentElement ?? []}
                        collisionPadding={8}
                        hideWhenDetached
                        className='z-10 max-h-[var(--radix-dropdown-menu-content-available-height)] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto rounded-md border border-solid border-[#d1d9df] bg-white shadow-lg'
                      >
                        <Menu.RadioGroup value={field.value} onValueChange={field.onChange}>
                          {['Уверенно', 'Не уверенно'].map((mark) => (
                            <Menu.RadioItem
                              key={mark}
                              value={mark}
                              className='flex min-h-11 cursor-pointer items-center justify-between px-3 outline-none data-highlighted:bg-[#edf2f5] data-[state=checked]:text-[#a33e16]'
                            >
                              {mark}
                              <Menu.ItemIndicator>
                                <Check size={16} />
                              </Menu.ItemIndicator>
                            </Menu.RadioItem>
                          ))}
                        </Menu.RadioGroup>
                      </Menu.Content>
                    </Menu.Root>
                  )}
                />
              </div>
            ))}
          </div>
        </section>
      </form>
    </Frame>
  )
}

function TrainingData(props: FormProps & { labId?: number }) {
  const { eventId, departmentId, plan, labId } = props
  const routes = useFetchLaboratoryRouteDictionaryList({ laboratoryId: labId })
  const saved = useFetchEventDepartPlanLabaAscent(eventId, departmentId, plan.id)
  if (routes.isError || saved.isError)
    return (
      <Failure
        {...props}
        retry={() => {
          void routes.refetch()
          void saved.refetch()
        }}
      />
    )
  if (!routes.data || !saved.data)
    return (
      <Frame {...props}>
        <div role='status'>Загрузка трасс…</div>
      </Frame>
    )
  if (!routes.data.length) return <Frame {...props}>В этой лаборатории пока нет трасс.</Frame>
  return <TrainingResult {...props} routes={routes.data} saved={saved.data} />
}

function NamedLab(props: FormProps) {
  const lab = useFetchLaboratoryByName(props.plan.type === 'Лекция' ? 'Лекторий' : 'Практорий')
  if (lab.isError) return <Failure {...props} retry={lab.refetch} />
  if (!lab.data)
    return (
      <Frame {...props}>
        <div role='status'>Загрузка лаборатории…</div>
      </Frame>
    )
  return <TrainingData {...props} labId={lab.data.id} />
}

function Failure({ retry, ...props }: Props & { retry: () => void }) {
  return (
    <Frame {...props}>
      <div role='alert'>
        Не удалось загрузить данные.{' '}
        <button type='button' className='underline' onClick={() => retry()}>
          Повторить
        </button>
      </div>
    </Frame>
  )
}

export function PublicPlanResult(props: Props) {
  const { eventId, departmentId, plan } = props
  const query = useFetchEventDepartmentMemberList({
    eventId,
    departmentId,
    selectedDate: plan.start,
  })
  if (query.isError) return <Failure {...props} retry={query.refetch} />
  if (!query.data)
    return (
      <Frame {...props}>
        <div role='status'>Загрузка участников…</div>
      </Frame>
    )
  const members = query.data.flatMap((m) =>
    m.member_id ? [{ id: m.member_id, name: m.member_fio || m.fio || String(m.member_id) }] : [],
  )
  if (!members.length) return <Frame {...props}>На эту дату в отделении нет участников.</Frame>
  if (plan.type === 'Восхождение') return <AscentResult {...props} members={members} />
  if (plan.type === 'Лекция' || plan.type === 'Практика')
    return <NamedLab {...props} members={members} />
  return <TrainingData {...props} members={members} labId={plan.laba} />
}
