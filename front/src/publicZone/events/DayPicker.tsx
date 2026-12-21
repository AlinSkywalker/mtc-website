import { format } from 'date-fns'
import { useEffect, useRef } from 'react'
import { ru } from 'date-fns/locale'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

export function DayPicker({
  days,
  index,
  select,
}: {
  days: Date[]
  index: number
  select: (day: number) => void
}) {
  const currentRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const button = currentRef.current
    const strip = button?.parentElement
    if (button && strip) {
      strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2
    }
  }, [index])
  const arrow =
    'grid size-9 shrink-0 place-items-center rounded-md border bg-white hover:bg-accent disabled:opacity-35 disabled:cursor-default'
  return (
    <div className='mb-5'>
      <p aria-live='polite' className='mb-3 flex items-center gap-2 text-sm font-semibold'>
        <CalendarDays size={16} className='text-primary' />
        {format(days[index], 'd MMMM yyyy, EEEE', { locale: ru })}
      </p>
      <div className='flex items-center gap-2'>
        <button
          type='button'
          aria-label='Предыдущий день'
          className={arrow}
          disabled={index === 0}
          onClick={() => select(index - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <div
          role='group'
          aria-label='Дни мероприятия'
          className='relative flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none]'
        >
          {days.map((day, i) => (
            <button
              type='button'
              key={day.getTime()}
              ref={index === i ? currentRef : null}
              aria-pressed={index === i}
              aria-label={format(day, 'd MMMM yyyy', { locale: ru })}
              className='flex min-w-16 shrink-0 flex-col items-center rounded-lg border bg-white px-3 py-2 text-sm hover:border-primary aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-white'
              onClick={() => select(i)}
            >
              <span className='text-xs uppercase opacity-75'>
                {format(day, 'EEEEEE', { locale: ru })}
              </span>
              <span className='font-display text-xs font-bold'>{format(day, 'dd.MM')}</span>
            </button>
          ))}
        </div>
        <button
          type='button'
          aria-label='Следующий день'
          className={arrow}
          disabled={index === days.length - 1}
          onClick={() => select(index + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
