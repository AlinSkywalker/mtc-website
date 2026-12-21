import { useState, type ReactNode } from 'react'
import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ArrowLeft, ListChecks, Pencil, Plus } from 'lucide-react'
import type { DepartPlanItem } from '../../../types/api'
import { Button } from '../../../components/ui/button'
import { dateLabel, panel, segment, segmented } from '../../../components/publicEvent/shared'
import type { AssignmentSelection } from './AssignmentEditor'
import { DayPlan } from './DayPlan'
import { departmentName, type Participant } from './useDistribution'

export function ParticipantSchedule({
  person,
  plans,
  plansStatus,
  back,
  edit,
  notice,
}: {
  person: Participant
  plans: Map<string, DepartPlanItem[]>
  plansStatus?: ReactNode
  back: () => void
  edit: (selection: AssignmentSelection) => void
  notice: string
}) {
  const [unassigned, setUnassigned] = useState(false)
  const [selecting, setSelecting] = useState(false)
  const [checked, setChecked] = useState<string[]>([])
  const missing = person.days.length - person.assigned
  const days = unassigned ? person.days.filter((day) => !day.department) : person.days
  const visibleChecked = days.filter((day) => checked.includes(day.date))
  const allChecked = days.length > 0 && visibleChecked.length === days.length
  const toggleDate = (date: string) =>
    setChecked((previous) =>
      previous.includes(date) ? previous.filter((item) => item !== date) : [...previous, date],
    )

  return (
    <section className='grid gap-3'>
      <div className={`${panel} p-4 md:p-5`}>
        <Button variant='ghost' onClick={back} className='mb-2 min-h-11 md:hidden'>
          <ArrowLeft /> К участникам
        </Button>
        <h2 className='font-display text-lg font-bold md:text-xl'>{person.name}</h2>
        {person.days.length ? (
          <>
            <p className='mt-1 text-sm text-muted-foreground'>
              {dateLabel(person.days[0].date)} — {dateLabel(person.days.at(-1)?.date)}
            </p>
            <div className='mt-3 grid gap-1'>
              <span className='text-sm font-semibold'>
                Распределено {person.assigned} из {person.days.length} дн.
              </span>
              <progress
                aria-label='Распределено дней'
                max={person.days.length}
                value={person.assigned}
                className='h-2 w-full accent-primary'
              />
            </div>
          </>
        ) : (
          <p className='mt-2 text-sm text-muted-foreground'>Даты пребывания не указаны</p>
        )}
      </div>
      {!!person.days.length && (
        <div className='fixed inset-x-0 bottom-0 z-[1100] flex flex-wrap items-center gap-2 border-t bg-white px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:sticky md:inset-x-auto md:top-[64px] md:bottom-auto md:z-10 md:rounded-lg md:border md:p-3'>
          {selecting ? (
            <>
              <Button
                variant='ghost'
                className='min-h-11 px-2'
                onClick={() => {
                  setSelecting(false)
                  setChecked([])
                }}
              >
                Отмена
              </Button>
              <Button
                variant='outline'
                className='min-h-11 grow px-2 md:grow-0'
                disabled={!person.days.some((day) => day.department && checked.includes(day.date))}
                onClick={() => edit({ kind: 'clear', dates: checked })}
              >
                Снять
              </Button>
              <Button
                className='min-h-11 grow px-2 md:grow-0'
                disabled={!checked.length}
                onClick={() => edit({ kind: 'assign', dates: checked })}
              >
                Назначить ({checked.length})
              </Button>
            </>
          ) : (
            <>
              <Button className='min-h-11 grow md:grow-0' onClick={() => edit({ kind: 'assign' })}>
                <Plus /> Назначить отделение
              </Button>
              <Button
                variant='outline'
                className='min-h-11'
                aria-label='Выбрать даты'
                onClick={() => setSelecting(true)}
              >
                <ListChecks />
                <span className='hidden sm:inline'>Выбрать даты</span>
              </Button>
              {person.assigned > 0 && (
                <details className='relative ml-auto'>
                  <summary
                    className='flex h-11 cursor-pointer list-none items-center rounded-md border px-3 font-bold'
                    aria-label='Дополнительные действия'
                  >
                    ⋯
                  </summary>
                  <Button
                    variant='outline'
                    className='absolute right-0 bottom-full mb-1 min-h-11 bg-white shadow-md md:top-full md:bottom-auto md:mt-1'
                    onClick={(event) => {
                      event.currentTarget.closest('details')?.removeAttribute('open')
                      edit({ kind: 'clear' })
                    }}
                  >
                    Снять все назначения
                  </Button>
                </details>
              )}
            </>
          )}
        </div>
      )}
      <div
        role='status'
        className={notice ? 'rounded-md border bg-white p-3 text-sm text-[#166447]' : 'sr-only'}
      >
        {notice}
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        <div className={`${segmented} mb-0`}>
          <button
            type='button'
            className={segment}
            aria-pressed={!unassigned}
            onClick={() => setUnassigned(false)}
          >
            Все дни
          </button>
          <button
            type='button'
            className={segment}
            aria-pressed={unassigned}
            onClick={() => setUnassigned(true)}
          >
            Без отделения ({missing})
          </button>
        </div>
        {selecting && !!days.length && (
          <Button
            variant='ghost'
            className='min-h-11'
            onClick={() =>
              setChecked((previous) => {
                const visible = new Set(days.map((day) => day.date))
                const hidden = previous.filter((date) => !visible.has(date))
                return allChecked ? hidden : [...hidden, ...visible]
              })
            }
          >
            {allChecked ? 'Снять выбор дат' : 'Выбрать все видимые даты'}
          </Button>
        )}
      </div>
      {plansStatus}
      <ul className={`${panel} divide-y`}>
        {days.map((day) => {
          const date = format(parseISO(day.date), 'd MMM, EEE', { locale: ru })
          return (
            <li key={day.date} className='flex items-start gap-3 p-3 sm:p-4'>
              {selecting && (
                <input
                  type='checkbox'
                  aria-label={`Выбрать ${date}`}
                  className='my-2 size-5 shrink-0 accent-primary'
                  checked={checked.includes(day.date)}
                  onChange={() => toggleDate(day.date)}
                />
              )}
              <time dateTime={day.date} className='w-[5.5rem] shrink-0 pt-1 text-sm font-semibold'>
                {date}
              </time>
              <div className='grid min-w-0 flex-1 gap-1 pt-1'>
                {day.department ? (
                  <>
                    <strong className='text-sm'>{departmentName(day.department)}</strong>
                    <DayPlan
                      plans={plans.get(`${day.date}/${day.department.id}`)}
                      unavailable={!!plansStatus}
                    />
                  </>
                ) : (
                  <span className='text-sm text-muted-foreground'>Без отделения</span>
                )}
              </div>
              {!selecting && (
                <Button
                  variant='ghost'
                  size='icon'
                  className='size-11'
                  aria-label={`${day.department ? 'Изменить' : 'Назначить'} отделение на ${date}`}
                  title={day.department ? 'Изменить отделение' : 'Назначить отделение'}
                  onClick={() => edit({ kind: 'day', date: day.date })}
                >
                  {day.department ? <Pencil /> : <Plus />}
                </Button>
              )}
            </li>
          )
        })}
        {!days.length && (
          <li className='p-4 text-sm text-muted-foreground'>
            {unassigned ? 'Дней без отделения нет' : 'Дней пребывания нет'}
          </li>
        )}
      </ul>
    </section>
  )
}
