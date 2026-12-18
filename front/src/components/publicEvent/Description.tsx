import { useState } from 'react'
import {
  useFetchEventInstructorsList,
  type EventDetails,
  type UpcomingEvent,
} from '../../queries/event'
import { useFetchEventBaseList } from '../../queries/eventBase'
import { EventMemberPopover } from '../EventMemberPopover'
import { EventBasePopover } from '../EventBasePopover'
import { label, panel, type CardData } from './shared'

type Item = { name?: string; id?: number; role?: string }
type Popup = { kind: 'member' | 'base'; id: number; anchor: HTMLElement }

function Overview({
  event,
  team,
  bases,
}: {
  event: CardData['event']
  team: Item[]
  bases: Item[]
}) {
  const [popup, setPopup] = useState<Popup | null>(null)
  function itemLink({ name, id }: Item, kind: Popup['kind']) {
    return id ? (
      <button
        className='text-left font-medium underline decoration-dashed decoration-primary underline-offset-4 hover:text-primary'
        onClick={(e) => setPopup({ kind, id, anchor: e.currentTarget })}
      >
        {name}
      </button>
    ) : (
      name
    )
  }
  const prices = [
    ['Учебная смена', event.price, event.price_desc],
    ['Спортивная смена', event.price_sport, event.price_sport_desc],
    ['Предоплата', event.price_tourist, event.price_tourist_desc],
  ] as const
  const heading = 'mb-4 font-display text-sm font-bold uppercase'
  return (
    <div className='grid items-start gap-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]'>
      <div className='grid gap-5'>
        <section className={`${panel} p-5 md:p-6`}>
          <h2 className={heading}>Описание</h2>
          <p className='leading-relaxed whitespace-pre-wrap'>
            {event.event_full_desc || event.event_desc || 'Описание пока не опубликовано'}
          </p>
          {event.raion_name_list?.length ? (
            <div className='mt-5 border-t border-dashed pt-4'>
              <p className={label}>Район проведения</p>
              {event.raion_name_list.join(', ')}
            </div>
          ) : null}
        </section>
        {team.some((item) => item.name) && (
          <section className={`${panel} p-5 md:p-6`}>
            <h2 className={heading}>Команда</h2>
            <dl className='grid gap-4 sm:grid-cols-2'>
              {team.map(
                (person, i) =>
                  person.name && (
                    <div key={i}>
                      <dt className={label}>{person.role}</dt>
                      <dd className='mt-1'>{itemLink(person, 'member')}</dd>
                    </div>
                  ),
              )}
            </dl>
          </section>
        )}
      </div>
      <div className='grid gap-5'>
        {(event.sport_prepayment || prices.some(([, price, note]) => price || note)) && (
          <section className={`${panel} p-5 md:p-6`}>
            <h2 className={heading}>Стоимость</h2>
            <dl className='divide-y'>
              {prices.map(([name, price, note]) =>
                price || note ? (
                  <div key={name} className='py-4 first:pt-0 last:pb-0'>
                    <dt className={label}>{name}</dt>
                    <dd>
                      {price ? (
                        <div className='mt-1 font-display text-xl font-bold'>
                          {price.toLocaleString('ru-RU')} ₽
                        </div>
                      ) : null}
                      {note && (
                        <p className='mt-2 text-sm whitespace-pre-line text-muted-foreground'>
                          {note}
                        </p>
                      )}
                    </dd>
                  </div>
                ) : null,
              )}
            </dl>
            {event.sport_prepayment ? (
              <p className='mt-4 border-t pt-4 text-sm'>
                Предоплата за спортивную смену · {event.sport_prepayment.toLocaleString('ru-RU')} ₽
              </p>
            ) : null}
          </section>
        )}
        {bases.length > 0 && (
          <section className={`${panel} p-5 md:p-6`}>
            <h2 className={heading}>Проживание</h2>
            <ul className='space-y-2'>
              {bases.map((base, i) => (
                <li key={i}>{itemLink(base, 'base')}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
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

export function GuestDescription({ event }: { event: UpcomingEvent }) {
  return (
    <Overview
      event={event}
      team={[
        { name: event.st_fio, role: 'Старший тренер' },
        { name: event.ob_fio, role: 'Ответственный за безопасность' },
      ]}
      bases={event.base_names_list?.map((name) => ({ name })) || []}
    />
  )
}

export function Description({ event }: { event: EventDetails }) {
  const instructors = useFetchEventInstructorsList(event.id)
  const bases = useFetchEventBaseList(event.id)
  const team = [
    { name: event.st?.fio, id: event.st?.id, role: 'Старший тренер' },
    { name: event.ob?.fio, id: event.ob?.id, role: 'Ответственный за безопасность' },
    { name: event.doctor?.fio, id: event.doctor?.id, role: 'Врач' },
    ...(instructors.data || []).map((m) => ({
      name: m.fio,
      id: Number(m.member_id),
      role: 'Инструктор',
    })),
  ]
  return (
    <Overview
      event={event}
      team={team}
      bases={(bases.data || []).map((b) => ({ name: b.base_name, id: b.base_id }))}
    />
  )
}
