import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import type { DepartmentItem, DepartPlanItem } from '../../../types/api'
import { EventEditor } from '../../../components/publicEvent/EventEditor'
import { dateLabel } from '../../../components/publicEvent/shared'
import { DayPlan } from './DayPlan'
import { isDepartmentActiveOn } from '../../../utils/isDepartmentActiveOn'
import { departmentName, type Participant } from './useDistribution'

export type AssignmentSelection =
  | { kind: 'day'; date: string }
  | { kind: 'assign'; dates?: string[] }
  | { kind: 'clear'; dates?: string[] }

export function AssignmentEditor({
  person,
  departments,
  selection,
  plans,
  plansUnavailable,
  close,
  save,
}: {
  person: Participant
  departments: DepartmentItem[]
  selection: AssignmentSelection
  plans: Map<string, DepartPlanItem[]>
  plansUnavailable: boolean
  close: () => void
  save: (departmentId: number | null, dates: string[], onlyUnassigned: boolean) => Promise<void>
}) {
  const singleDay =
    selection.kind === 'day' ? person.days.find((day) => day.date === selection.date) : undefined
  const clearing = selection.kind === 'clear'
  const requested = selection.kind === 'day' ? [selection.date] : selection.dates
  const days = requested ? person.days.filter((day) => requested.includes(day.date)) : person.days
  const available = departments.filter((department) =>
    days.some((day) => isDepartmentActiveOn(department, day.date)),
  )
  const [id, setId] = useState(singleDay?.department ? String(singleDay.department.id) : '')
  const [scope, setScope] = useState<'all' | 'free' | 'manual'>('all')
  const [checked, setChecked] = useState<string[]>([])
  const department = available.find((item) => String(item.id) === id)
  const eligible = department
    ? days.filter((day) => isDepartmentActiveOn(department, day.date))
    : []
  const free = eligible.filter((day) => !day.department)
  const targets = clearing
    ? days.filter((day) => day.department)
    : singleDay && id === ''
      ? [singleDay]
      : scope === 'free'
        ? free
        : scope === 'manual'
          ? eligible.filter((day) => checked.includes(day.date))
          : eligible
  const changed = targets.filter((day) => day.department?.id !== department?.id)
  const replaced = changed.filter((day) => day.department).length
  const outside = days.length - eligible.length

  return (
    <EventEditor
      title={
        clearing
          ? 'Снять назначения'
          : singleDay
            ? format(parseISO(singleDay.date), 'd MMMM, EEEE', { locale: ru })
            : 'Назначить отделение'
      }
      editing
      mobileSheet
      submitDisabled={!changed.length || (!clearing && id !== '' && !department)}
      submitLabel={
        clearing
          ? `Снять назначения (${changed.length})`
          : singleDay
            ? 'Сохранить'
            : `Назначить (${changed.length})`
      }
      onClose={close}
      onSave={() =>
        save(
          department?.id ?? null,
          targets.map((day) => day.date),
          scope === 'free',
        )
      }
    >
      <div>
        <strong>{person.name}</strong>
        {!singleDay && !!person.days.length && (
          <p>
            {dateLabel(person.days[0].date)} — {dateLabel(person.days.at(-1)?.date)}
          </p>
        )}
      </div>
      {clearing ? (
        <p>Назначения будут сняты на {changed.length} дн.</p>
      ) : singleDay ? (
        <fieldset className='m-0 grid gap-2 border-0 p-0'>
          <legend className='mb-2 font-semibold'>Отделение</legend>
          {!available.length && <p>Нет доступных отделений</p>}
          {available.map((item) => (
            <label
              key={item.id}
              className='flex cursor-pointer items-start gap-3 rounded-md border p-3 has-checked:border-primary has-checked:bg-[#fff7f0]'
            >
              <input
                name='department'
                type='radio'
                className='mt-1 accent-primary'
                checked={id === String(item.id)}
                onChange={() => setId(String(item.id))}
              />
              <span className='grid min-w-0 gap-1'>
                <span className='font-semibold'>
                  {departmentName(item)}
                  {singleDay.department?.id === item.id && ' · Текущее'}
                </span>
                <DayPlan
                  plans={plans.get(`${singleDay.date}/${item.id}`)}
                  unavailable={plansUnavailable}
                />
              </span>
            </label>
          ))}
          <label className='flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3'>
            <input
              name='department'
              type='radio'
              className='accent-primary'
              checked={id === ''}
              onChange={() => setId('')}
            />
            Без отделения
          </label>
        </fieldset>
      ) : (
        <>
          <label className='grid gap-2 font-semibold'>
            Отделение
            <select
              className='reg-input'
              value={id}
              onChange={(event) => {
                setId(event.target.value)
                setChecked([])
              }}
            >
              <option value=''>
                {available.length ? 'Выберите отделение' : 'Нет доступных отделений'}
              </option>
              {available.map((item) => (
                <option key={item.id} value={item.id}>
                  {departmentName(item)} ({dateLabel(item.depart_dates, 'dd.MM')} —{' '}
                  {dateLabel(item.depart_datef, 'dd.MM')})
                </option>
              ))}
            </select>
          </label>
          {department && (
            <>
              <fieldset className='m-0 grid gap-1 border-0 p-0'>
                <legend className='mb-1 font-semibold'>На какие даты назначить</legend>
                <label className='flex min-h-10 items-center gap-2'>
                  <input
                    name='scope'
                    type='radio'
                    checked={scope === 'all'}
                    onChange={() => setScope('all')}
                    className='accent-primary'
                  />
                  Все доступные даты ({eligible.length})
                </label>
                <label className='flex min-h-10 items-center gap-2'>
                  <input
                    name='scope'
                    type='radio'
                    checked={scope === 'free'}
                    onChange={() => setScope('free')}
                    className='accent-primary'
                  />
                  Только свободные даты ({free.length})
                </label>
                <label className='flex min-h-10 items-center gap-2'>
                  <input
                    name='scope'
                    type='radio'
                    checked={scope === 'manual'}
                    onChange={() => setScope('manual')}
                    className='accent-primary'
                  />
                  Выбрать даты вручную
                </label>
              </fieldset>
              {scope === 'manual' && (
                <div className='grid max-h-52 gap-1 overflow-y-auto rounded-md border p-2'>
                  {eligible.map((day) => (
                    <label key={day.date} className='flex min-h-10 items-center gap-3 px-2'>
                      <input
                        type='checkbox'
                        className='accent-primary'
                        checked={checked.includes(day.date)}
                        onChange={(event) =>
                          setChecked(
                            event.target.checked
                              ? [...checked, day.date]
                              : checked.filter((date) => date !== day.date),
                          )
                        }
                      />
                      {dateLabel(day.date, 'dd.MM')} ·{' '}
                      {day.department ? departmentName(day.department) : 'Без отделения'}
                    </label>
                  ))}
                </div>
              )}
              <div aria-live='polite' className='rounded-md bg-[#f3f7fa] p-3 text-sm'>
                Дней с изменениями — {changed.length}.{' '}
                {replaced > 0 && `Будет заменено назначений — ${replaced}. `}
                {outside > 0 && `Дней вне периода отделения — ${outside}.`}
              </div>
            </>
          )}
        </>
      )}
    </EventEditor>
  )
}
