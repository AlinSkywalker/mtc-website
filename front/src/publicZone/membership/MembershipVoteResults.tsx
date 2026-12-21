import { ChevronDown } from 'lucide-react'
import type { MembershipApplicationItem } from '../../types/api'
import { green, red } from './membershipApplicationStyles'

export function Results({ votes = [] }: Pick<MembershipApplicationItem, 'votes'>) {
  const yes = votes.filter((v) => v.vote === 'yes').length
  const no = votes.length - yes
  return (
    <details className='group border-t border-[#e4eaef] pt-2.5'>
      <summary className='flex min-h-11 cursor-pointer list-none items-center justify-between gap-1 py-2.5 text-sm font-semibold text-[#a33e16] [&::-webkit-details-marker]:hidden'>
        <span className='group-open:hidden'>Результаты голосования</span>
        <span className='hidden group-open:inline'>Скрыть результаты голосования</span>
        <ChevronDown aria-hidden size={18} className='shrink-0 group-open:rotate-180' />
      </summary>
      <div className='mt-0.5 grid gap-2 rounded-md border border-[#e4eaef] bg-[#f7f9fb] p-3 text-sm'>
        <div className='flex items-center gap-2 font-semibold'>
          <span className='flex-1'>Голоса</span>
          {yes > 0 && <span className={green}>{yes} за</span>}
          {no > 0 && <span className={red}>{no} против</span>}
        </div>
        {votes.length ? (
          <ul>
            {votes.map(({ memberId, fio, vote }) => (
              <li key={memberId} className='flex items-center justify-between gap-2.5 py-[5px]'>
                {fio}
                <span className={vote === 'yes' ? green : red}>
                  {vote === 'yes' ? 'Да' : 'Нет'}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-muted-foreground'>Голосов пока нет</p>
        )}
      </div>
    </details>
  )
}
