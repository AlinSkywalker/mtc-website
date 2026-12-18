import useMediaQuery from '@mui/material/useMediaQuery'
import { useFetchMemberAscentList } from '../../queries/member'
import type { MemberAscentItem } from '../../types/api'
import { dateLabel, panel, Status } from '../publicEvent/shared'
import clock from '../../assets/profile/clock.svg'

const grades: Record<string, string> = {
  '1Б': 'bg-[#c8ecdd] text-[#17604b]',
  '2А': 'bg-[#ebf4ff] text-[#254e9d]',
  '2Б': 'bg-[#cfdfff] text-[#254e9d]',
  '3А': 'bg-[#f4eeff] text-[#57388f]',
  '3Б': 'bg-[#e5d6ff] text-[#57388f]',
  '4А': 'bg-[#fff2e4] text-[#963b00]',
  '4Б': 'bg-[#ffddc2] text-[#963b00]',
  '5А': 'bg-[#fdedef] text-[#9c243e]',
  '5Б': 'bg-[#f7ccd2] text-[#9c243e]',
  '6А': 'bg-[#e9edf2] text-[#293345]',
  '6Б': 'bg-[#414d61] text-white',
}

function Grade({ code }: { code?: string }) {
  if (!code) return <>—</>
  return (
    <span
      className={`inline-block shrink-0 rounded px-[7px] py-0.5 text-xs leading-[17px] font-semibold ${grades[code] || 'bg-accent'}`}
    >
      {code}
    </span>
  )
}

function Times({ row }: { row: MemberAscentItem }) {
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

function AscentCard({ row }: { row: MemberAscentItem }) {
  const role = [row.asc_typ, row.asc_kolu != null ? `${row.asc_kolu} чел.` : null]
    .filter(Boolean)
    .join(' · ')
  const details = [
    ['Дата', dateLabel(row.asc_date)],
    ['Мероприятие', row.event_name],
    ['Роль и группа', role],
    ['Руководитель', row.asc_ruk],
  ]
  return (
    <li className={`${panel} grid gap-2.5 p-3.5`}>
      <div>
        <div className='flex items-start justify-between gap-2'>
          <h3 className='text-[17px] leading-[22px] font-semibold'>{row.mount_name || '—'}</h3>
          <Grade code={row.rout_comp} />
        </div>
        <p className='mt-[3px] text-sm leading-[19px] text-muted-foreground'>
          {row.rout_name || '—'}
        </p>
      </div>
      <dl className='grid grid-cols-[2fr_3fr] gap-x-2 gap-y-[7px] rounded-md bg-background px-2.5 py-2'>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className='text-xs text-muted-foreground'>{label}</dt>
            <dd className='mt-px text-[13px] leading-[18px] font-medium'>{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <Times row={row} />
    </li>
  )
}

function DesktopAscentCard({ row }: { row: MemberAscentItem }) {
  const details = [
    ['Руководитель', row.asc_ruk],
    ['Роль', row.asc_typ],
    ['Мероприятие', row.event_name],
    ['Участников', row.asc_kolu],
  ] as const
  return (
    <li className={`${panel} flex min-w-0 flex-col gap-2.5 px-4 py-3.5`}>
      <div>
        <div className='flex min-h-7 items-center gap-2'>
          <h3 className='text-[17px] leading-6 font-semibold'>{row.mount_name || '—'}</h3>
          <Grade code={row.rout_comp} />
          <span className='ml-auto shrink-0 text-[13px] text-muted-foreground'>
            {dateLabel(row.asc_date)}
          </span>
        </div>
        <p className='mt-[3px] whitespace-pre-line'>{row.rout_name || '—'}</p>
      </div>
      <dl className='grid grid-cols-[minmax(0,1fr)_164px] gap-x-4 gap-y-1 border-t border-[#e3e8ed] pt-2.5'>
        {details.map(([label, value]) => (
          <div key={label} className='grid grid-cols-[94px_minmax(0,1fr)] gap-1.5'>
            <dt className='text-xs leading-5 font-semibold text-muted-foreground'>{label}</dt>
            <dd>{value ?? '—'}</dd>
          </div>
        ))}
      </dl>
      <Times row={row} />
    </li>
  )
}

const plurals = new Intl.PluralRules('ru')
export function ProfileAscents({ memberId }: { memberId: number }) {
  const desktop = useMediaQuery('(min-width:960px)')
  const { data, isLoading, isError } = useFetchMemberAscentList(memberId)
  if (!data?.length)
    return (
      <div className='club'>
        <Status loading={isLoading} error={isError} empty='Восхождений пока нет' />
      </div>
    )
  const form = plurals.select(data.length)
  const count = `${data.length} ${form === 'one' ? 'запись' : form === 'few' ? 'записи' : 'записей'}`
  const Card = desktop ? DesktopAscentCard : AscentCard
  return (
    <section aria-labelledby='ascents-heading' className='club text-sm [overflow-wrap:anywhere]'>
      <div className='mb-2.5 flex items-center justify-between min-[960px]:mb-4'>
        <h2 id='ascents-heading' className='text-[21px] leading-7 font-semibold md:text-[22px]'>
          Восхождения
        </h2>
        <span className='text-[13px] text-muted-foreground min-[960px]:rounded-[5px] min-[960px]:border min-[960px]:bg-white min-[960px]:px-2.5 min-[960px]:py-1 min-[960px]:leading-[18px] min-[960px]:font-medium'>
          {count}
        </span>
      </div>
      <ul className='grid gap-2.5 min-[960px]:grid-cols-2 min-[960px]:gap-3.5'>
        {data.map((row) => (
          <Card key={row.id} row={row} />
        ))}
      </ul>
    </section>
  )
}
