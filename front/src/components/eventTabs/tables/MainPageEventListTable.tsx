import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { parseISO } from 'date-fns'
import { useFetchMainPageEventList, type UpcomingEvent } from '../../../queries/event'
import { useAuth } from '../../../hooks/useAuth'
import { getFormattedNumber } from '../../../utils/numbers'
import { EventMemberPopover } from '../../EventMemberPopover'
import { EventBasePopover } from '../../EventBasePopover'
import { Button } from '../../ui/button'

const dates = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
const fullDates = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
function period(start?: string, finish?: string) {
  if (!start || !finish) return ''
  const a = parseISO(start)
  const b = parseISO(finish)
  if (!Number.isFinite(+a) || !Number.isFinite(+b)) return ''
  const formatter =
    a.getFullYear() === new Date().getFullYear() && b.getFullYear() === a.getFullYear()
      ? dates
      : fullDates
  return formatter.formatRange(a, b)
}

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  if (!children) return null
  return (
    <div className={wide ? 'md:col-span-2' : ''}>
      <dt className='mb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase'>
        {label}
      </dt>
      <dd className='text-sm leading-relaxed whitespace-pre-wrap'>{children}</dd>
    </div>
  )
}

type Popup = { kind: 'member' | 'base'; id: number; anchor: HTMLElement }
function EventDetails({ event, authenticated }: { event: UpcomingEvent; authenticated: boolean }) {
  const [popup, setPopup] = useState<Popup | null>(null)
  function info(kind: Popup['kind'], id: number | undefined, name?: string) {
    if (!id || !name || !authenticated) return name
    return (
      <button
        className='underline decoration-dashed underline-offset-4 hover:text-primary'
        onClick={(e) => setPopup({ kind, id, anchor: e.currentTarget })}
      >
        {name}
      </button>
    )
  }
  const prices = [
    [
      'Путёвка на учебную смену',
      event.price,
      event.price_desc,
      'Включает стартовый и организационный взносы, занятия и проведение восхождений.',
    ],
    [
      'Путёвка на спортивную смену',
      event.price_sport,
      event.price_sport_desc,
      'Организация соревнований, судейство, оформление протоколов и награждение.',
    ],
    [
      'Предоплата',
      event.price_tourist,
      event.price_tourist_desc,
      'Организация проживания и трансфера для сопровождающих и отдыхающих.',
    ],
  ] as const

  return (
    <div className='flex flex-col gap-5 border-t px-4 py-5 md:px-5'>
      <dl className='grid gap-x-8 gap-y-4 md:grid-cols-2'>
        <Field label='Описание' wide>
          {event.event_full_desc}
        </Field>
        <Field label='Старший тренер'>{event.st_fio}</Field>
        <Field label='Ответственный за безопасность'>{event.ob_fio}</Field>
        <Field label='Врач'>{event.doctor_fio}</Field>
        <Field label='Район проведения'>{event.raion_name_list?.join(', ')}</Field>
        {event.base_names_list?.length ? (
          <Field label='Проживание'>
            {event.base_names_list.map((name, i) => (
              <div key={i}>{info('base', event.base_id_list?.[i], name)}</div>
            ))}
          </Field>
        ) : null}
        {event.depart_types_list?.length ? (
          <Field label='Отделения' wide>
            {event.depart_types_list.map((type, i) => (
              <div key={i}>
                <strong>{type}</strong>{' '}
                {period(event.depart_start_dates_list?.[i], event.depart_finish_dates_list?.[i])}
                {event.depart_instructors_fio_list?.[i] && (
                  <>
                    {' '}
                    · {['СО', 'НП', 'УТ'].includes(type) ? 'Инструктор' : 'Тренер'} —{' '}
                    {info(
                      'member',
                      Number(event.depart_instructors_id_list?.[i]),
                      event.depart_instructors_fio_list[i],
                    )}
                  </>
                )}
              </div>
            ))}
          </Field>
        ) : null}
      </dl>
      {prices.map(([label, price, description, hint]) =>
        price || description ? (
          <details key={label} className='border-t pt-3 text-sm'>
            <summary className='cursor-pointer font-semibold'>
              {label} · {getFormattedNumber(price) || 'Условия'}
            </summary>
            <p className='mt-2 whitespace-pre-wrap text-muted-foreground'>{description || hint}</p>
          </details>
        ) : null,
      )}
      <Button asChild className='h-auto self-start whitespace-normal'>
        <Link to={`/event/${event.id}`}>
          Карточка мероприятия <ArrowRight />
        </Link>
      </Button>
      {popup?.kind === 'member' && (
        <EventMemberPopover
          memberId={popup.id}
          anchorEl={popup.anchor}
          open
          setAnchorEl={() => setPopup(null)}
        />
      )}
      {popup?.kind === 'base' && (
        <EventBasePopover
          baseId={String(popup.id)}
          anchorEl={popup.anchor}
          open
          setAnchorEl={() => setPopup(null)}
        />
      )}
    </div>
  )
}

export function MainPageEventListTable() {
  const { isAuthenticated } = useAuth()
  return <EventCalendar key={String(isAuthenticated)} isAuthenticated={isAuthenticated} />
}

function EventCalendar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [past, setPast] = useState(false)
  const { data, isLoading, isError, refetch } = useFetchMainPageEventList(isAuthenticated && past)
  const [expanded, setExpanded] = useState<number | null>(null)
  return (
    <section
      id='events'
      aria-labelledby='events-title'
      className='flex scroll-mt-24 flex-col gap-8'
    >
      <div className='flex flex-col gap-2'>
        <h2
          id='events-title'
          className='font-display text-xl font-bold tracking-tight uppercase sm:text-2xl md:text-3xl'
        >
          {isAuthenticated ? 'Мероприятия' : 'Ближайшие мероприятия'}
        </h2>
        {isAuthenticated ? (
          <p className='text-base text-muted-foreground'>
            Календарь событий Центра альпинистской подготовки
          </p>
        ) : data?.length ? (
          <p className='leading-relaxed text-muted-foreground'>
            Нажмите на мероприятие, чтобы увидеть подробности
          </p>
        ) : null}
      </div>
      {isAuthenticated && (
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div
            role='group'
            aria-label='Период мероприятий'
            className='flex w-full gap-1 rounded-lg bg-accent p-1 sm:w-auto'
          >
            {[
              { label: 'Предстоящие', value: false },
              { label: 'Прошедшие', value: true },
            ].map(({ label, value }) => (
              <button
                type='button'
                key={label}
                aria-pressed={past === value}
                onClick={() => {
                  if (past !== value) {
                    setExpanded(null)
                    setPast(value)
                  }
                }}
                className='h-10 flex-1 rounded-md border border-transparent px-2 text-sm font-semibold text-muted-foreground aria-pressed:border-border aria-pressed:bg-white aria-pressed:text-foreground sm:min-w-[142px] sm:text-[15px]'
              >
                {label}
              </button>
            ))}
          </div>
          <p className='text-sm text-muted-foreground'>
            {past ? 'Сначала последние по дате начала' : 'Сначала ближайшие по дате начала'}
          </p>
        </div>
      )}
      {isLoading && <p role='status'>Загружаем мероприятия…</p>}
      {isError && (
        <div role='alert'>
          Не удалось загрузить мероприятия.{' '}
          <Button variant='link' onClick={() => refetch()}>
            Повторить
          </Button>
        </div>
      )}
      {!isError && data?.length === 0 && (
        <p>{past ? 'Прошедших мероприятий пока нет.' : 'Пока нет запланированных мероприятий.'}</p>
      )}
      <ul className='flex flex-col gap-3'>
        {data?.map((event) => {
          const open = expanded === event.id
          const levels = [...new Set(event.depart_types_list)].join(' · ')
          return (
            <li key={event.id}>
              <article className='overflow-hidden rounded-lg border bg-white wrap-anywhere'>
                <button
                  type='button'
                  aria-expanded={open}
                  aria-controls={`details-${event.id}`}
                  onClick={() => setExpanded(open ? null : event.id)}
                  className='flex w-full items-stretch text-left transition-colors hover:bg-accent/50'
                >
                  <time
                    dateTime={event.event_start}
                    className='flex w-24 shrink-0 items-center border-r border-dashed px-3 py-4 font-display text-xs leading-snug font-bold sm:text-sm md:w-32 md:px-4 md:text-base'
                  >
                    {period(event.event_start, event.event_finish)}
                  </time>
                  <span className='flex min-w-0 flex-1 flex-col gap-1 px-3 py-4 md:px-5'>
                    {event.event_type && (
                      <span className='text-xs font-medium tracking-wider text-muted-foreground uppercase'>
                        {event.event_type}
                      </span>
                    )}
                    <span className='text-lg leading-snug font-semibold text-pretty'>
                      {event.event_name}
                    </span>
                    {event.event_desc && (
                      <span className='text-sm leading-relaxed text-muted-foreground'>
                        {event.event_desc}
                      </span>
                    )}
                  </span>
                  <span className='flex shrink-0 items-center gap-3 pr-3 md:pr-5'>
                    {levels && (
                      <span className='hidden max-w-40 rounded-md bg-secondary px-2.5 py-1 font-display text-xs font-bold text-secondary-foreground sm:inline'>
                        {levels}
                      </span>
                    )}
                    <ChevronDown
                      className={`size-5 transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </span>
                </button>
                <div id={`details-${event.id}`} hidden={!open}>
                  {open && <EventDetails event={event} authenticated={isAuthenticated} />}
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
