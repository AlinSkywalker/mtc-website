import { format, isValid, parseISO } from 'date-fns'
import type { EventDetails, UpcomingEvent } from '../../queries/event'

export type CardData = { guest: true; event: UpcomingEvent } | { guest: false; event: EventDetails }

export function dateLabel(value?: string | Date | null, pattern = 'dd.MM.yyyy') {
  const date = typeof value === 'string' ? parseISO(value) : value
  return date && isValid(date) ? format(date, pattern) : '—'
}

export const label = 'text-xs font-medium uppercase tracking-wider text-muted-foreground'

export const panel = 'overflow-hidden rounded-lg border bg-white'

export const segmented = 'mb-6 flex gap-1 rounded-lg bg-accent p-1 sm:w-fit'

export const segment =
  'flex-1 rounded-md px-2 py-2 text-sm font-semibold text-muted-foreground whitespace-nowrap aria-pressed:bg-white aria-pressed:text-foreground aria-pressed:shadow-sm aria-[current=page]:bg-white aria-[current=page]:text-foreground aria-[current=page]:shadow-sm sm:px-4'
