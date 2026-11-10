export type DateItem = {
  id: number
  date: string
}

export function getDatesInRange(startDate: Date, endDate: Date): DateItem[] {
  const date = new Date(startDate.getTime())

  const dates: DateItem[] = []
  let i = 0
  while (date <= endDate) {
    dates.push({ id: i, date: new Date(date).toLocaleString('ru-RU').substring(0, 10) })
    date.setDate(date.getDate() + 1)
    i++
  }

  return dates
}
