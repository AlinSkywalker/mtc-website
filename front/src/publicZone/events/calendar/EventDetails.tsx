import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { UpcomingEvent } from '../../../queries/event'
import { getFormattedNumber } from '../../../utils/numbers'
import { EventMemberPopover } from '../../../components/EventMemberPopover'
import { EventBasePopover } from '../../../components/EventBasePopover'
import { Button } from '../../../components/ui/button'
import { Field } from './EventDetailField'
import { period } from './eventPeriod'

type Popup = { kind: 'member' | 'base'; id: number; anchor: HTMLElement }

export function EventDetails({
  event,
  authenticated,
}: {
  event: UpcomingEvent
  authenticated: boolean
}) {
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
