import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useFetchMainPageEventList } from '../../../queries/event'
import { Button } from '../../../components/ui/button'
import { period } from './eventPeriod'
import { EventDetails } from './EventDetails'

export function EventCalendar({ isAuthenticated }: { isAuthenticated: boolean }) {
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
          <Button variant='link' onClick={() => void refetch()}>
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
