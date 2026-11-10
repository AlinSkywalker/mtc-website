export const getFormattedNumber = (number: number | null | undefined): string => {
  return number
    ? new Intl.NumberFormat('ru', { style: 'currency', currency: 'RUB' }).format(number)
    : ''
}
