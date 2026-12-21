import type { PublicMember } from '../../queries/publicMember'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useFetchMemberAscentList } from '../../queries/member'
import { Status } from '../publicEvent/Status'
import { DesktopAscentCard } from './DesktopAscentCard'
import { AscentCard } from './AscentCard'

const plurals = new Intl.PluralRules('ru')

export function ProfileAscents({
  memberId,
  records,
}: {
  memberId?: number
  records?: PublicMember['ascents']
}) {
  const desktop = useMediaQuery('(min-width:960px)')
  const { data: privateRecords, isLoading, isError } = useFetchMemberAscentList(memberId)
  const data = records ?? privateRecords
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
