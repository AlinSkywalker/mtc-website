import { parseISO } from 'date-fns'

const dates = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })

const fullDates = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function period(start?: string, finish?: string) {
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
