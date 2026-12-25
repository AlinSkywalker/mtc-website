import type { components } from '../../../../api/openapi'

export type Day = components['schemas']['CommunicationDay']
export type Entry = Day['entries'][number]
export type Input = components['schemas']['CommunicationInput']
export type Editor =
  | { department: Day['departments'][number]; time: string; entry?: Entry }
  | { department?: undefined; time?: string; entry?: undefined }

export function eventClock(timeZone: string) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date())
}

export function overdue(date: string, time: string, now: string) {
  const minutes = (day: string, clock: string) => Date.parse(day + 'T' + clock + ':00Z') / 60000
  return minutes(now.slice(0, 10), now.slice(11, 16)) - minutes(date, time) >= 15
}

export function entryLabel(entry: Entry) {
  if (entry.no_contact || entry.direction === 'Пропуск') return 'Нет связи'
  const location = entry.route_section
    ? 'R' + entry.route_section
    : (entry.location_type === 'Участок' && entry.place_fact) ||
      entry.location_type ||
      (entry.direction === 'Бивуак' ? 'Бивуак' : entry.place_fact || entry.place_plan)
  const arrow = entry.direction === 'Подъем' ? '↑' : entry.direction === 'Спуск' ? '↓' : ''
  return (
    [location, entry.location_type === 'Бивуак' ? entry.place_fact : null, arrow]
      .filter(Boolean)
      .join(' ') || 'Связь'
  )
}
