import type { AscentCardRow } from './ascentCardTypes'
import { dateLabel } from '../publicEvent/shared'
import clock from '../../assets/profile/clock.svg'

export function Times({ row }: { row: Pick<AscentCardRow, 'asc_times' | 'asc_timesf'> }) {
  const start = dateLabel(row.asc_times, 'dd.MM.yyyy HH:mm')
  const summit = dateLabel(row.asc_timesf, 'dd.MM.yyyy HH:mm')
  if (start === '—' && summit === '—') return null
  return (
    <div className='flex flex-col gap-0.5 text-[13px] leading-[18px] text-muted-foreground min-[960px]:flex-row min-[960px]:items-center min-[960px]:gap-2 min-[960px]:flex-wrap min-[960px]:rounded min-[960px]:bg-background min-[960px]:px-2 min-[960px]:py-1.5 min-[960px]:font-medium'>
      <img src={clock} alt='' className='hidden min-[960px]:block' />
      {start !== '—' && <span>Старт: {start}</span>}
      {start !== '—' && summit !== '—' && <span className='hidden min-[960px]:block'>·</span>}
      {summit !== '—' && <span>На вершине: {summit}</span>}
    </div>
  )
}
