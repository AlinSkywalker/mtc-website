import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarDays, LockKeyhole, LockKeyholeOpen, MapPin, Pencil } from 'lucide-react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import mountains from '../../assets/mountains-hero.png'
import { EventApplicationDialog } from '../../components/eventTabs/dialogs/EventApplicationDialog'
import { EventStatusControl } from '../../components/eventTabs/components/EventStatusControl'
import { useIsAdmin } from '../../hooks/useIsAdmin'
import { Button } from '../../components/ui/button'
import type { CardData } from '../../components/publicEvent/shared'

export function EventHeader({
  event,
  guest,
  levels,
  inlineApplication,
}: {
  event: CardData['event']
  guest: boolean
  levels?: string[]
  inlineApplication?: boolean
}) {
  const isAdmin = useIsAdmin()
  const [open, setOpen] = useState(false)
  const range = [event.event_start, event.event_finish]
    .map((day) => format(day, 'd MMMM yyyy', { locale: ru }))
    .join(' — ')
  const canApply = new Date(event.event_finish) > new Date()
  const types = [...new Set(levels?.filter((type) => type && type !== 'ХЗ'))]
  const action = 'h-11 bg-primary px-5 font-semibold text-white'
  return (
    <>
      <header className='club relative isolate bg-secondary text-secondary-foreground'>
        <img className='absolute inset-0 -z-10 size-full object-cover' alt='' src={mountains} />
        <div className='absolute inset-0 -z-10 bg-linear-to-b from-secondary/75 via-secondary/90 to-secondary' />
        <div className='mx-auto max-w-6xl px-4 py-8 md:px-6 md:pb-12'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/'
              className='inline-flex items-center gap-2 text-sm font-medium text-white/75 hover:text-white'
            >
              <ArrowLeft size={16} />
              Все мероприятия
            </Link>
            {!guest && isAdmin && (
              <Button
                asChild
                variant='outline'
                className='border-white/50 bg-secondary/50 text-white hover:bg-white hover:text-foreground'
              >
                <Link to={`/crm/event/${event.id}`}>
                  <Pencil />
                  Редактировать мероприятие
                </Link>
              </Button>
            )}
          </div>
          <div className='mt-10 flex flex-wrap items-center gap-3 md:mt-14'>
            {typeof event.event_type === 'string' && (
              <span className='text-xs font-semibold tracking-widest text-primary uppercase'>
                {event.event_type}
              </span>
            )}
            {types.length > 0 && (
              <span className='rounded-md bg-background px-2 py-0.5 font-display text-xs font-bold text-foreground'>
                Кат. {types.join(' · ')}
              </span>
            )}
            <EventStatusControl
              key={event.id}
              event={event}
              guest={guest}
              publicDialog
              renderStatusButton={({ closed, disabled, label, onClick }) => (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='border-white/35 bg-secondary/30 text-white/90 shadow-none hover:border-white/60 hover:bg-white/10 hover:text-white'
                  disabled={disabled}
                  onClick={onClick}
                >
                  {closed ? (
                    <LockKeyholeOpen aria-hidden className='size-3.5' />
                  ) : (
                    <LockKeyhole aria-hidden className='size-3.5' />
                  )}
                  {label}
                </Button>
              )}
            />
          </div>
          <h1 className='mt-3 font-display text-[clamp(1.65rem,5vw,3.75rem)] leading-tight font-extrabold tracking-tight wrap-anywhere text-balance uppercase'>
            {event.event_name}
          </h1>
          {event.event_desc && (
            <p className='mt-3 max-w-3xl leading-relaxed text-white/85 md:text-lg'>
              {event.event_desc}
            </p>
          )}
          <div className='mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm'>
            <span className='flex items-center gap-2'>
              <CalendarDays className='size-4 shrink-0 text-primary' />
              {range}
            </span>
            {event.raion_name_list?.length ? (
              <span className='flex items-center gap-2'>
                <MapPin className='size-4 shrink-0 text-primary' />
                {event.raion_name_list.join(', ')}
              </span>
            ) : null}
          </div>
          {canApply && (
            <div
              className={
                inlineApplication
                  ? 'mt-6 flex md:mt-8'
                  : 'fixed inset-x-0 bottom-0 z-[1100] flex items-center justify-end gap-4 border-t bg-white p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-foreground md:static md:mt-8 md:justify-start md:border-0 md:bg-transparent md:p-0 md:text-white'
              }
            >
              {guest ? (
                <Button asChild className={action}>
                  <Link to='/crm/login'>Войти для участия</Link>
                </Button>
              ) : (
                <Button className={action} onClick={() => setOpen(true)}>
                  Подать заявку
                </Button>
              )}
            </div>
          )}
        </div>
      </header>
      {open && !guest && <EventApplicationDialog event={event} onClose={() => setOpen(false)} />}
    </>
  )
}
