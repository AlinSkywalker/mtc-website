import { format, isValid, parseISO } from 'date-fns'
import type { ReactNode } from 'react'
import type { EventDetails, UpcomingEvent } from '../../queries/event'

export type CardData = { guest: true; event: UpcomingEvent } | { guest: false; event: EventDetails }

export function dateLabel(value?: string | Date, pattern = 'dd.MM.yyyy') {
  const date = typeof value === 'string' ? parseISO(value) : value
  return date && isValid(date) ? format(date, pattern) : '—'
}

export const label = 'text-xs font-medium uppercase tracking-wider text-muted-foreground'
export const panel = 'overflow-hidden rounded-lg border bg-white'
export const segmented = 'mb-6 flex gap-1 rounded-lg bg-accent p-1 sm:w-fit'
export const segment =
  'flex-1 rounded-md px-2 py-2 text-sm font-semibold text-muted-foreground whitespace-nowrap aria-pressed:bg-white aria-pressed:text-foreground aria-pressed:shadow-sm aria-[current=page]:bg-white aria-[current=page]:text-foreground aria-[current=page]:shadow-sm sm:px-4'

export function Badge({
  children,
  tone = 'gray',
}: {
  children: ReactNode
  tone?: 'dark' | 'orange' | 'soft' | 'gray'
}) {
  const colors = {
    dark: 'bg-secondary text-white',
    orange: 'bg-primary text-white',
    soft: 'bg-primary/10 text-primary',
    gray: 'bg-accent text-muted-foreground',
  }
  return (
    <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${colors[tone]}`}>
      {children}
    </span>
  )
}

export function Status({
  loading,
  error,
  empty,
}: {
  loading?: boolean
  error?: boolean
  empty?: string
}) {
  return (
    <p role='status' className={`${panel} p-5 text-sm text-muted-foreground`}>
      {loading ? 'Загрузка…' : error ? 'Не удалось загрузить данные' : empty || 'Данных пока нет'}
    </p>
  )
}
